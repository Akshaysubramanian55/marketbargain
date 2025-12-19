import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllProductsAdmin, approveProduct } from '../featutes/products/productSlice';
import axios from '../api/axiosConfig';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';



export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { all } = useSelector(s => s.products);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchAllProductsAdmin());
    axios.get('/users')
      .then(res => setUsers(res.data))
      .catch(() => {});
  }, [dispatch]);

  const handleApprove = async (id) => {
    setLoading(true);
    await dispatch(approveProduct(id));
    dispatch(fetchAllProductsAdmin());
    setLoading(false);
  };

  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text('Users List', 14, 20);
  
      const tableColumn = ['Name', 'Email', 'Role'];
      const tableRows = users.map(user => [
        user.name || 'N/A',
        user.email || 'N/A',
        user.role || 'user'
      ]);
  
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 30,
        styles: { fontSize: 10, cellPadding: 4 },
        headStyles: { fillColor: [37, 99, 235], textColor: 255 },
      });
  
      doc.save('users_list.pdf');
    } catch (error) {
      console.error('PDF generation failed:', error);
    }
  };
  
  
  
  
  const pendingProducts = all.filter(p => !p.approved);
  const approvedProducts = all.filter(p => p.approved);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <div style={styles.stats}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{all.length}</div>
            <div style={styles.statLabel}>Total Products</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{pendingProducts.length}</div>
            <div style={styles.statLabel}>Pending Approval</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{users.length}</div>
            <div style={styles.statLabel}>Total Users</div>
          </div>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(activeTab === 'products' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('products')}
        >
          Products
        </button>
        <button
          style={{ ...styles.tab, ...(activeTab === 'users' ? styles.tabActive : {}) }}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'products' ? (
          <>
            {pendingProducts.length > 0 && (
              <section style={styles.section}>
                <h2 style={styles.sectionTitle}>
                  Pending Approval ({pendingProducts.length})
                </h2>
                <div style={styles.grid}>
                  {pendingProducts.map(p => (
                    <div key={p._id} style={styles.productCard}>
                      <div style={styles.productImageWrapper}>
                        <img
                          src={p.images?.[0]
                            ? `http://localhost:5000${p.images[0]}`
                            : 'https://via.placeholder.com/300x200'}
                          alt={p.name}
                          style={styles.productImage}
                        />
                        <span style={styles.badge}>Pending</span>
                      </div>
                      <div style={styles.productInfo}>
                        <h3 style={styles.productName}>{p.name}</h3>
                        <p style={styles.productSeller}>
                          <span style={styles.sellerIcon}>👤</span>
                          {p.seller?.name || 'Unknown Seller'}
                        </p>
                        {p.price && (
                          <p style={styles.productPrice}>Rs.{p.price.toFixed(2)}</p>
                        )}
                        <button
                          style={{ ...styles.approveBtn, ...(loading ? styles.btnDisabled : {}) }}
                          onClick={() => handleApprove(p._id)}
                          disabled={loading}
                        >
                          {loading ? 'Processing...' : '✓ Approve Product'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>
                Approved Products ({approvedProducts.length})
              </h2>
              <div style={styles.grid}>
                {approvedProducts.map(p => (
                  <div key={p._id} style={styles.productCard}>
                    <div style={styles.productImageWrapper}>
                      <img
                        src={p.images?.[0]
                          ? `http://localhost:5000${p.images[0]}`
                          : 'https://via.placeholder.com/300x200'}
                        alt={p.name}
                        style={styles.productImage}
                      />
                      <span style={styles.badgeApproved}>Approved</span>
                    </div>
                    <div style={styles.productInfo}>
                      <h3 style={styles.productName}>{p.name}</h3>
                      <p style={styles.productSeller}>
                        <span style={styles.sellerIcon}>👤</span>
                        {p.seller?.name || 'Unknown Seller'}
                      </p>
                      {p.price && (
                        <p style={styles.productPrice}>Rs.{p.price.toFixed(2)}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : (
          <section style={styles.section}>
            <div style={styles.userHeader}>
              <h2 style={styles.sectionTitle}>All Users ({users.length})</h2>
              <button onClick={handleDownloadPDF} style={styles.downloadBtn}>
                📥 Download PDF
              </button>
            </div>

            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeader}>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Email</th>
                    <th style={styles.th}>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} style={styles.tr}>
                      <td style={styles.td}>{u.name}</td>
                      <td style={styles.td}>{u.email}</td>
                      <td style={styles.td}>
                        <span style={{
                          ...styles.roleBadge,
                          ...(u.role === 'admin'
                            ? styles.roleAdmin
                            : u.role === 'seller'
                            ? styles.roleSeller
                            : styles.roleUser)
                        }}>
                          {u.role || 'user'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f7fa',
    padding: '24px',
  },
  header: {
    marginBottom: '32px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '24px',
  },
  stats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  statValue: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: '8px',
  },
  statLabel: {
    fontSize: '14px',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    borderBottom: '2px solid #e2e8f0',
  },
  tab: {
    padding: '12px 24px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748b',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer',
    position: 'relative',
    transition: 'color 0.3s',
  },
  tabActive: {
    color: '#2563eb',
    borderBottom: '2px solid #2563eb',
    marginBottom: '-2px',
  },
  content: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '32px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  section: {
    marginBottom: '48px',
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '24px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  productCard: {
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1px solid #e2e8f0',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  productImageWrapper: {
    position: 'relative',
    width: '100%',
    height: '200px',
    backgroundColor: '#e2e8f0',
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  badge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: '#f59e0b',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '16px',
    fontSize: '12px',
    fontWeight: '600',
  },
  badgeApproved: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: '#10b981',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '16px',
    fontSize: '12px',
    fontWeight: '600',
  },
  productInfo: {
    padding: '16px',
  },
  productName: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '8px',
  },
  productSeller: {
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  sellerIcon: {
    fontSize: '14px',
  },
  productPrice: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: '12px',
  },
  approveBtn: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  btnDisabled: {
    backgroundColor: '#94a3b8',
    cursor: 'not-allowed',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    backgroundColor: '#f8fafc',
    borderBottom: '2px solid #e2e8f0',
  },
  th: {
    padding: '16px',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: '600',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  tr: {
    borderBottom: '1px solid #e2e8f0',
    transition: 'background-color 0.2s',
  },
  td: {
    padding: '16px',
    fontSize: '14px',
    color: '#1a202c',
  },
  userName: {
    fontWeight: '500',
  },
  roleBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  roleAdmin: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
  },
  roleSeller: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  roleUser: {
    backgroundColor: '#f3f4f6',
    color: '#374151',
  },
  userHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  downloadBtn: {
    backgroundColor: '#2563eb',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};