import React, { useEffect, useState } from 'react';
import axios from '../api/axiosConfig';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../featutes/cart/cartSlice';
import { proposeBargain, fetchBuyerBargains, respondBargain } from '../featutes/bargain/bargainSlice';

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [offerPrice, setOfferPrice] = useState('');
  const [myBargain, setMyBargain] = useState(null);
  const [addedMessage, setAddedMessage] = useState(''); 
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const user = token ? JSON.parse(localStorage.getItem('user')) : null;

  if (!token || !user) {
    return (
      <>
        <style>{styles}</style>
        <div className="login-required">
          <div className="login-card">
            <svg className="login-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <h2>Authentication Required</h2>
            <p>Please login to view product details and make purchases</p>
            <button onClick={() => navigate('/login')} className="btn-login-required">
              Go to Login
            </button>
          </div>
        </div>
      </>
    );
  }

  // Fetch product details
  useEffect(() => {
    axios.get(`/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(err => console.error(err));
  }, [id]);

  // Fetch buyer bargains
  useEffect(() => {
    if (user?.id) {
      dispatch(fetchBuyerBargains())
        .then(res => {
          const existing = res.payload.find(b => b.product._id === id);
          if (existing) setMyBargain(existing);
        });
    }
  }, [dispatch, id, user]);

  if (!product) {
    return (
      <>
        <style>{styles}</style>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading product details...</p>
        </div>
      </>
    );
  }

  // Add to cart handler
  const handleAddToCart = () => {
    dispatch(addToCart({ productId: product._id, quantity: 1, userId: user?.id }))
      .then(() => {
        setAddedMessage('success');
        setTimeout(() => setAddedMessage(''), 3000);
      })
      .catch(() => {
        setAddedMessage('error');
        setTimeout(() => setAddedMessage(''), 3000);
      });
  };

  // Propose bargain handler
  const handleProposeBargain = () => {
    if (!offerPrice) return alert('Enter your offer');
    dispatch(proposeBargain({ productId: product._id, offerPrice: Number(offerPrice) }))
      .then(res => setMyBargain(res.payload));
    setOfferPrice('');
  };

  // Accept counter offer
  const handleAcceptCounter = () => {
    if (!myBargain?.counterOffer) return;
    dispatch(respondBargain({ id: myBargain._id, status: 'accepted' }))
      .then(res => setMyBargain(res.payload));
  };

  return (
    <>
      <style>{styles}</style>
      <div className="product-details-container">
        <div className="product-details-wrapper">
          {/* Image Section */}
          <div className="product-image-section">
            <div className="product-image-wrapper">
              <img
                src={product.images?.[0] ? `http://localhost:5000${product.images[0]}` : 'https://via.placeholder.com/600'}
                alt={product.name}
                className="product-image"
              />
            </div>
          </div>

          {/* Info Section */}
          <div className="product-info-section">
            <div className="product-header">
              <h1 className="product-title">{product.name}</h1>
              {product.quantity > 0 ? (
                <span className="stock-badge stock-in">In Stock</span>
              ) : (
                <span className="stock-badge stock-out">Out of Stock</span>
              )}
            </div>

            <div className="product-price-section">
              <span className="product-price">₹{product.price.toLocaleString()}</span>
              <span className="product-stock">Available: {product.quantity} units</span>
            </div>

            <div className="product-description">
              <h3>Description</h3>
              <p>{product.description}</p>
            </div>

            {/* Add to Cart Button */}
            <button 
              className="btn-add-to-cart" 
              onClick={handleAddToCart}
              disabled={product.quantity === 0}
            >
              <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Add to Cart
            </button>

            {/* Success/Error Message */}
            {addedMessage && (
              <div className={`cart-message ${addedMessage === 'success' ? 'message-success' : 'message-error'}`}>
                {addedMessage === 'success' ? (
                  <>
                    <svg className="message-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Item added to cart successfully!
                  </>
                ) : (
                  <>
                    <svg className="message-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Failed to add item to cart
                  </>
                )}
              </div>
            )}

            {/* Bargain Section */}
            <div className="bargain-section">
              <h3 className="bargain-title">
                <svg className="section-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Bargain Zone
              </h3>

              {myBargain ? (
                <div className="bargain-status">
                  <div className="bargain-card">
                    <div className="bargain-row">
                      <span className="bargain-label">Your Offer:</span>
                      <span className="bargain-value">₹{myBargain.offerPrice.toLocaleString()}</span>
                    </div>
                    <div className="bargain-row">
                      <span className="bargain-label">Status:</span>
                      <span className={`status-badge status-${myBargain.status}`}>
                        {myBargain.status.charAt(0).toUpperCase() + myBargain.status.slice(1)}
                      </span>
                    </div>
                    
                    {myBargain.status === 'countered' && (
                      <>
                        <div className="bargain-row counter-offer-row">
                          <span className="bargain-label">Counter Offer:</span>
                          <span className="bargain-value counter-price">₹{myBargain.counterOffer.toLocaleString()}</span>
                        </div>
                        <button className="btn-accept-counter" onClick={handleAcceptCounter}>
                          <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Accept Counter Offer
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bargain-propose">
                  <p className="bargain-description">Make an offer and negotiate the price!</p>
                  <div className="bargain-input-group">
                    <span className="input-prefix">₹</span>
                    <input
                      type="number"
                      placeholder="Enter your offer"
                      value={offerPrice}
                      onChange={e => setOfferPrice(e.target.value)}
                      className="bargain-input"
                    />
                  </div>
                  <button onClick={handleProposeBargain} className="btn-propose">
                    <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    Propose Bargain
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const styles = `
  * {
    box-sizing: border-box;
  }

  .product-details-container {
    min-height: 100vh;
    padding: 40px 20px;
  }

  .product-details-wrapper {
    max-width: 1200px;
    margin: 0 auto;
    background: white;
    border-radius: 24px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
  }

  @media (max-width: 768px) {
    .product-details-wrapper {
      grid-template-columns: 1fr;
    }
  }

  /* Image Section */
  .product-image-section {
    background: #f8f9fa;
    padding: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .product-image-wrapper {
    width: 100%;
    max-width: 500px;
    aspect-ratio: 1;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    background: white;
  }

  .product-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }

  .product-image:hover {
    transform: scale(1.05);
  }

  /* Info Section */
  .product-info-section {
    padding: 40px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .product-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .product-title {
    font-size: 32px;
    font-weight: 700;
    color: #1a202c;
    margin: 0;
    line-height: 1.2;
    flex: 1;
  }

  .stock-badge {
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
  }

  .stock-in {
    background: #d1fae5;
    color: #065f46;
  }

  .stock-out {
    background: #fee2e2;
    color: #991b1b;
  }

  .product-price-section {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 20px 0;
    border-top: 2px solid #e5e7eb;
    border-bottom: 2px solid #e5e7eb;
  }

  .product-price {
    font-size: 36px;
    font-weight: 800;
    color: #667eea;
    margin: 0;
  }

  .product-stock {
    font-size: 16px;
    color: #6b7280;
    margin: 0;
  }

  .product-description {
    margin: 0;
  }

  .product-description h3 {
    font-size: 18px;
    font-weight: 600;
    color: #374151;
    margin: 0 0 12px 0;
  }

  .product-description p {
    font-size: 16px;
    line-height: 1.6;
    color: #6b7280;
    margin: 0;
  }

  .btn-add-to-cart {
    width: 100%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 16px 24px;
    border-radius: 12px;
    font-size: 18px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }

  .btn-add-to-cart:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
  }

  .btn-add-to-cart:disabled {
    background: #d1d5db;
    cursor: not-allowed;
    box-shadow: none;
  }

  .btn-icon {
    width: 20px;
    height: 20px;
  }

  /* Messages */
  .cart-message {
    padding: 16px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    font-weight: 500;
    animation: slideIn 0.3s ease;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .message-success {
    background: #d1fae5;
    color: #065f46;
    border: 2px solid #34d399;
  }

  .message-error {
    background: #fee2e2;
    color: #991b1b;
    border: 2px solid #f87171;
  }

  .message-icon {
    width: 24px;
    height: 24px;
    flex-shrink: 0;
  }

  .bargain-section {
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    padding: 24px;
    border-radius: 16px;
    margin-top: 8px;
  }

  .bargain-title {
    font-size: 20px;
    font-weight: 700;
    color: #78350f;
    margin: 0 0 20px 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .section-icon {
    width: 24px;
    height: 24px;
  }

  .bargain-card {
    background: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .bargain-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #e5e7eb;
  }

  .bargain-row:last-child {
    border-bottom: none;
  }

  .counter-offer-row {
    background: #fef3c7;
    margin: 12px -20px 16px -20px;
    padding: 12px 20px;
    border-bottom: none;
  }

  .bargain-label {
    font-size: 14px;
    color: #6b7280;
    font-weight: 500;
  }

  .bargain-value {
    font-size: 20px;
    font-weight: 700;
    color: #1a202c;
  }

  .counter-price {
    color: #d97706;
  }

  .status-badge {
    padding: 6px 12px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 600;
    text-transform: capitalize;
  }

  .status-pending {
    background: #dbeafe;
    color: #1e40af;
  }

  .status-accepted {
    background: #d1fae5;
    color: #065f46;
  }

  .status-rejected {
    background: #fee2e2;
    color: #991b1b;
  }

  .status-countered {
    background: #fef3c7;
    color: #92400e;
  }

  .btn-accept-counter {
    width: 100%;
    background: #10b981;
    color: white;
    border: none;
    padding: 12px 20px;
    border-radius: 10px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 4px;
  }

  .btn-accept-counter:hover {
    background: #059669;
    transform: translateY(-1px);
  }

  .bargain-propose {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .bargain-description {
    font-size: 14px;
    color: #78350f;
    margin: 0;
    font-weight: 500;
  }

  .bargain-input-group {
    position: relative;
    display: flex;
    align-items: center;
  }

  .input-prefix {
    position: absolute;
    left: 16px;
    font-size: 18px;
    font-weight: 600;
    color: #6b7280;
  }

  .bargain-input {
    width: 100%;
    padding: 14px 16px 14px 40px;
    border: 2px solid #d97706;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 600;
    transition: all 0.2s ease;
    background: white;
  }

  .bargain-input:focus {
    outline: none;
    border-color: #92400e;
    box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.1);
  }

  .btn-propose {
    background: #d97706;
    color: white;
    border: none;
    padding: 14px 24px;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .btn-propose:hover {
    background: #b45309;
    transform: translateY(-1px);
  }

  .login-required {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .login-card {
    background: white;
    padding: 48px;
    border-radius: 24px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    text-align: center;
    max-width: 400px;
    width: 100%;
  }

  .login-icon {
    width: 64px;
    height: 64px;
    color: #667eea;
    margin: 0 auto 24px;
  }

  .login-card h2 {
    font-size: 28px;
    font-weight: 700;
    color: #1a202c;
    margin: 0 0 12px 0;
  }

  .login-card p {
    font-size: 16px;
    color: #6b7280;
    margin: 0 0 32px 0;
  }

  .btn-login-required {
    width: 100%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 16px 32px;
    border-radius: 12px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }

  .btn-login-required:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
  }

  /* Loading */
  .loading-container {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 20px;
  }

  .loading-spinner {
    width: 60px;
    height: 60px;
    border: 4px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .loading-container p {
    color: white;
    font-size: 18px;
    font-weight: 500;
  }
`;