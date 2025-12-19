import React, { useEffect, useState } from 'react';
import axios from '../api/axiosConfig';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchSellerBargains, respondBargain } from '../featutes/bargain/bargainSlice';

export default function SellerDashboard() {
  const { user } = useSelector(s => s.auth);
  const [products, setProducts] = useState([]);
  const [bargains, setBargains] = useState({});
  const [counterInput, setCounterInput] = useState({});
  const dispatch = useDispatch();

  useEffect(() => {
    axios.get('/products/seller')
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    dispatch(fetchSellerBargains())
      .then(res => {
        const grouped = {};
        res.payload.forEach(b => {
          if (!grouped[b.product._id]) grouped[b.product._id] = [];
          grouped[b.product._id].push(b);
        });
        setBargains(grouped);
      });
  }, [dispatch]);

  const handleRespond = (bargainId, action, productId) => {
    let payload = { id: bargainId, status: action };
    if (action === 'countered') {
      const counterOffer = counterInput[bargainId];
      if (!counterOffer) return alert('Enter counter offer');
      payload.counterOffer = Number(counterOffer);
    }

    dispatch(respondBargain(payload))
      .then(res => {
        setBargains(prev => ({
          ...prev,
          [productId]: prev[productId].map(b => 
            b._id === res.payload._id ? res.payload : b
          )
        }));
        setCounterInput(prev => ({ ...prev, [bargainId]: '' }));
      });
  };

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .product-card-hover {
          animation: fadeIn 0.3s ease-in;
        }

        @media (max-width: 768px) {
          .products-grid { grid-template-columns: 1fr !important; }
          .action-buttons { flex-direction: column !important; }
          .dashboard-header { flex-direction: column !important; align-items: flex-start !important; }
          .add-product-button { width: 100% !important; justify-content: center !important; }
        }
      `}</style>

      {/* Header */}
      <div style={styles.header} className="dashboard-header">
        <div style={styles.headerContent}>
          <h1 style={styles.title}>Seller Dashboard</h1>
          <p style={styles.subtitle}>Manage your products and bargains</p>
        </div>
        <Link to="/seller/add" style={styles.addButton} className="add-product-button">
          <span style={styles.plusIcon}>+</span>
          Add New Product
        </Link>
      </div>

      {/* Products Grid */}
      {products.length > 0 ? (
        <div style={styles.productsGrid} className="products-grid">
          {products.map(p => (
            <div key={p._id} style={styles.productCard} className="product-card-hover">
              <div style={styles.imageContainer}>
                <img 
                  src={p.images?.[0] ? `http://localhost:5000${p.images[0]}` : 'https://via.placeholder.com/300x200'} 
                  alt={p.name} 
                  style={styles.productImage}
                />
                <span style={{
                  ...styles.badge,
                  ...(p.approved ? styles.approvedBadge : styles.pendingBadge)
                }}>
                  {p.approved ? '✓ Approved' : '⏳ Pending'}
                </span>
              </div>
              
              <div style={styles.productContent}>
                <h3 style={styles.productName}>{p.name}</h3>
                <p style={styles.productPrice}>₹{p.price?.toLocaleString()}</p>
                
                <Link to={`/product/${p._id}`} style={styles.viewButton}>
                  View Details →
                </Link>

                {/* Bargains Section */}
                {bargains[p._id]?.length > 0 && (
                  <div style={styles.bargainsSection}>
                    <div style={styles.bargainsHeader}>
                      <span style={styles.bargainsTitle}>💬 Bargain Offers</span>
                      <span style={styles.bargainCount}>{bargains[p._id].length}</span>
                    </div>
                    
                    {bargains[p._id].map(b => (
                      <div 
                        key={b._id} 
                        style={{
                          ...styles.bargainCard,
                          ...(b.status === 'pending' ? styles.bargainPending : 
                              b.status === 'accepted' ? styles.bargainAccepted :
                              b.status === 'rejected' ? styles.bargainRejected :
                              styles.bargainCountered)
                        }}
                      >
                        <div style={styles.bargainInfo}>
                          <div style={styles.buyerInfo}>
                            <div style={styles.buyerAvatar}>
                              {b.buyer.name.charAt(0).toUpperCase()}
                            </div>
                            <div style={styles.buyerDetails}>
                              <div style={styles.buyerName}>{b.buyer.name}</div>
                              <div style={styles.buyerEmail}>{b.buyer.email}</div>
                            </div>
                          </div>
                          
                          <div style={styles.offerDetails}>
                            <div style={styles.offerRow}>
                              <span style={styles.offerLabel}>Original Offer:</span>
                              <span style={styles.offerPrice}>₹{b.offerPrice.toLocaleString()}</span>
                            </div>
                            {b.status === 'countered' && (
                              <div style={styles.offerRow}>
                                <span style={styles.offerLabel}>Your Counter:</span>
                                <span style={styles.counterPrice}>₹{b.counterOffer.toLocaleString()}</span>
                              </div>
                            )}
                            <div style={styles.statusBadge}>
                              {b.status === 'pending' && '🟡 Awaiting Response'}
                              {b.status === 'accepted' && '🟢 Accepted'}
                              {b.status === 'rejected' && '🔴 Rejected'}
                              {b.status === 'countered' && '🔵 Counter Offered'}
                            </div>
                          </div>
                        </div>

                        {b.status === 'pending' && (
                          <div style={styles.bargainActions}>
                            <input
                              type="number"
                              placeholder="Enter counter offer"
                              value={counterInput[b._id] || ''}
                              onChange={e => setCounterInput({ ...counterInput, [b._id]: e.target.value })}
                              style={styles.counterInput}
                              onFocus={e => e.target.style.borderColor = '#667eea'}
                              onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                            />
                            <div style={styles.actionButtons} className="action-buttons">
                              <button 
                                onClick={() => handleRespond(b._id, 'accepted', p._id)} 
                                style={{...styles.actionButton, ...styles.acceptButton}}
                                onMouseOver={e => e.target.style.transform = 'translateY(-2px)'}
                                onMouseOut={e => e.target.style.transform = 'translateY(0)'}
                              >
                                ✓ Accept
                              </button>
                              <button 
                                onClick={() => handleRespond(b._id, 'countered', p._id)} 
                                style={{...styles.actionButton, ...styles.counterButton}}
                                onMouseOver={e => e.target.style.transform = 'translateY(-2px)'}
                                onMouseOut={e => e.target.style.transform = 'translateY(0)'}
                              >
                                ↔ Counter
                              </button>
                              <button 
                                onClick={() => handleRespond(b._id, 'rejected', p._id)} 
                                style={{...styles.actionButton, ...styles.rejectButton}}
                                onMouseOver={e => e.target.style.transform = 'translateY(-2px)'}
                                onMouseOut={e => e.target.style.transform = 'translateY(0)'}
                              >
                                ✕ Reject
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📦</div>
          <h3 style={styles.emptyTitle}>No products found</h3>
          <p style={styles.emptyText}>Start by adding your first product to sell</p>
          <Link to="/seller/add" style={styles.emptyButton}>
            Add Product
          </Link>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f5f5f5',
    padding: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  headerContent: {
    flex: '1',
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  subtitle: {
    color: '#6b7280',
    margin: '0.5rem 0 0 0',
    fontSize: '1rem',
  },
  addButton: {
    background: '#667eea',
    color: 'white',
    padding: '0.875rem 1.75rem',
    borderRadius: '12px',
    textDecoration: 'none',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.2s',
    border: 'none',
    cursor: 'pointer',
  },
  plusIcon: {
    fontSize: '1.5rem',
    fontWeight: '300',
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '2rem',
  },
  productCard: {
    background: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: '220px',
    overflow: 'hidden',
    background: '#f3f4f6',
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.3s',
  },
  badge: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  approvedBadge: {
    background: '#dcfce7',
    color: '#16a34a',
  },
  pendingBadge: {
    background: '#fef3c7',
    color: '#ca8a04',
  },
  productContent: {
    padding: '1.5rem',
  },
  productName: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 0.5rem 0',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  productPrice: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#667eea',
    margin: '0 0 1rem 0',
  },
  viewButton: {
    display: 'inline-block',
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '0.875rem',
    marginBottom: '1rem',
    transition: 'color 0.2s',
  },
  bargainsSection: {
    marginTop: '1.5rem',
    paddingTop: '1.5rem',
    borderTop: '2px solid #f3f4f6',
  },
  bargainsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  bargainsTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#374151',
  },
  bargainCount: {
    background: '#667eea',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.875rem',
    fontWeight: '600',
  },
  bargainCard: {
    padding: '1rem',
    borderRadius: '12px',
    marginBottom: '1rem',
    border: '2px solid',
    transition: 'all 0.2s',
  },
  bargainPending: {
    background: '#fffbeb',
    borderColor: '#fbbf24',
  },
  bargainAccepted: {
    background: '#f0fdf4',
    borderColor: '#22c55e',
  },
  bargainRejected: {
    background: '#fef2f2',
    borderColor: '#ef4444',
  },
  bargainCountered: {
    background: '#eff6ff',
    borderColor: '#3b82f6',
  },
  bargainInfo: {
    marginBottom: '1rem',
  },
  buyerInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
  },
  buyerAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: '#667eea',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '1.125rem',
    flexShrink: 0,
  },
  buyerDetails: {
    flex: '1',
    minWidth: 0,
  },
  buyerName: {
    fontWeight: '600',
    color: '#1f2937',
    fontSize: '0.875rem',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  buyerEmail: {
    fontSize: '0.75rem',
    color: '#6b7280',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  offerDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  offerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  offerLabel: {
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  offerPrice: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#1f2937',
  },
  counterPrice: {
    fontSize: '1.125rem',
    fontWeight: '700',
    color: '#3b82f6',
  },
  statusBadge: {
    fontSize: '0.75rem',
    fontWeight: '600',
    marginTop: '0.5rem',
  },
  bargainActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  counterInput: {
    width: '100%',
    padding: '0.75rem',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '0.875rem',
    outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  },
  actionButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  actionButton: {
    flex: 1,
    padding: '0.625rem',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '0.875rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    color: 'white',
  },
  acceptButton: {
    background: '#22c55e',
  },
  counterButton: {
    background: '#3b82f6',
  },
  rejectButton: {
    background: '#ef4444',
  },
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    background: 'white',
    borderRadius: '16px',
    maxWidth: '500px',
    margin: '0 auto',
    boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)',
  },
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: '1rem',
  },
  emptyTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '0.5rem',
  },
  emptyText: {
    color: '#6b7280',
    marginBottom: '2rem',
    fontSize: '1rem',
  },
  emptyButton: {
    display: 'inline-block',
    background: '#667eea',
    color: 'white',
    padding: '0.875rem 2rem',
    borderRadius: '12px',
    textDecoration: 'none',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
};