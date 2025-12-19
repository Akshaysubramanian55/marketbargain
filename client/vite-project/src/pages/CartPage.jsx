import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCart, removeFromCart } from '../featutes/cart/cartSlice';
import { Link, useNavigate } from 'react-router-dom';

export default function CartPage() {
  const dispatch = useDispatch();
  const { items } = useSelector(s => s.cart);
  const nav = useNavigate();

  useEffect(() => { dispatch(getCart()); }, [dispatch]);

  const total = items.reduce((s,i) => s + i.product.price * i.quantity, 0);

  return (
    <>
      <div className="cart-page">
        <div className="cart-container">
          <div className="cart-header">
            <h2 className="cart-title">Shopping Cart</h2>
            <p className="cart-subtitle">{items.length} {items.length === 1 ? 'item' : 'items'}</p>
          </div>

          {items.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-icon">🛒</div>
              <h3 className="empty-title">Your cart is empty</h3>
              <p className="empty-text">Looks like you haven't added anything to your cart yet</p>
              <Link to="/" className="btn-shop">Start Shopping</Link>
            </div>
          ) : (
            <div className="cart-content">
              <div className="cart-items-section">
                {items.map(i => (
                  <div key={i.product._id} className="cart-item">
                    <div className="item-info">
                      <h4 className="item-name">{i.product.name}</h4>
                      <p className="item-price">₹{i.product.price.toFixed(2)}</p>
                    </div>
                    <div className="item-actions">
                      <div className="item-quantity">
                        <span className="quantity-label">Qty:</span>
                        <span className="quantity-value">{i.quantity}</span>
                      </div>
                      <div className="item-subtotal">
                        <span className="subtotal-label">Subtotal:</span>
                        <span className="subtotal-value">₹{(i.product.price * i.quantity).toFixed(2)}</span>
                      </div>
                      <button 
                        className="btn-remove" 
                        onClick={() => dispatch(removeFromCart(i.product._id))}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div className="summary-card">
                  <h3 className="summary-title">Order Summary</h3>
                  <div className="summary-row">
                    <span className="summary-label">Subtotal</span>
                    <span className="summary-value">₹{total.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span className="summary-label">Shipping</span>
                    <span className="summary-value">Free</span>
                  </div>
                  <div className="summary-divider"></div>
                  <div className="summary-row summary-total">
                    <span className="summary-label">Total</span>
                    <span className="summary-value">₹{total.toFixed(2)}</span>
                  </div>
                  <button className="btn-checkout" onClick={() => nav('/checkout')}>
                    Proceed to Checkout
                  </button>
                  <Link to="/" className="btn-continue">Continue Shopping</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .cart-page {
          min-height: 100vh;
          padding: 40px 20px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }

        .cart-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .cart-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .cart-title {
          font-size: 36px;
          font-weight: 700;
          color: #2d3748;
          margin-bottom: 8px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .cart-subtitle {
          font-size: 16px;
          color: #718096;
        }

        .empty-cart {
          background: white;
          border-radius: 20px;
          padding: 60px 40px;
          text-align: center;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        }

        .empty-icon {
          font-size: 80px;
          margin-bottom: 20px;
          opacity: 0.5;
        }

        .empty-title {
          font-size: 24px;
          font-weight: 600;
          color: #2d3748;
          margin-bottom: 12px;
        }

        .empty-text {
          font-size: 16px;
          color: #718096;
          margin-bottom: 30px;
        }

        .btn-shop {
          display: inline-block;
          padding: 14px 32px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-decoration: none;
          border-radius: 10px;
          font-weight: 600;
          font-size: 16px;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .btn-shop:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
        }

        .cart-content {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 30px;
        }

        .cart-items-section {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .cart-item {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
        }

        .cart-item:hover {
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
          transform: translateY(-2px);
        }

        .item-info {
          margin-bottom: 16px;
        }

        .item-name {
          font-size: 18px;
          font-weight: 600;
          color: #2d3748;
          margin-bottom: 6px;
        }

        .item-price {
          font-size: 16px;
          color: #667eea;
          font-weight: 600;
        }

        .item-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        .item-quantity,
        .item-subtotal {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .quantity-label,
        .subtotal-label {
          font-size: 12px;
          color: #718096;
          font-weight: 500;
          text-transform: uppercase;
        }

        .quantity-value {
          font-size: 16px;
          color: #2d3748;
          font-weight: 600;
        }

        .subtotal-value {
          font-size: 18px;
          color: #2d3748;
          font-weight: 700;
        }

        .btn-remove {
          padding: 8px 20px;
          background: linear-gradient(135deg, #f56565 0%, #e53e3e 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(245, 101, 101, 0.3);
        }

        .btn-remove:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(245, 101, 101, 0.5);
        }

        .btn-remove:active {
          transform: translateY(0);
        }

        .cart-summary {
          position: sticky;
          top: 20px;
          height: fit-content;
        }

        .summary-card {
          background: white;
          border-radius: 20px;
          padding: 30px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        }

        .summary-title {
          font-size: 22px;
          font-weight: 700;
          color: #2d3748;
          margin-bottom: 24px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .summary-label {
          font-size: 15px;
          color: #718096;
          font-weight: 500;
        }

        .summary-value {
          font-size: 16px;
          color: #2d3748;
          font-weight: 600;
        }

        .summary-divider {
          height: 1px;
          background: #e2e8f0;
          margin: 20px 0;
        }

        .summary-total {
          margin-bottom: 24px;
        }

        .summary-total .summary-label {
          font-size: 18px;
          color: #2d3748;
          font-weight: 700;
        }

        .summary-total .summary-value {
          font-size: 24px;
          color: #667eea;
          font-weight: 700;
        }

        .btn-checkout {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
          margin-bottom: 12px;
        }

        .btn-checkout:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
        }

        .btn-checkout:active {
          transform: translateY(0);
        }

        .btn-continue {
          display: block;
          width: 100%;
          padding: 14px;
          background: transparent;
          color: #667eea;
          border: 2px solid #667eea;
          border-radius: 12px;
          font-weight: 600;
          font-size: 15px;
          text-align: center;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .btn-continue:hover {
          background: #667eea;
          color: white;
        }

        @media (max-width: 968px) {
          .cart-content {
            grid-template-columns: 1fr;
          }

          .cart-summary {
            position: static;
          }
        }

        @media (max-width: 640px) {
          .cart-page {
            padding: 20px 16px;
          }

          .cart-title {
            font-size: 28px;
          }

          .cart-item {
            padding: 20px;
          }

          .item-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .btn-remove {
            width: 100%;
            padding: 12px;
          }

          .summary-card {
            padding: 24px;
          }
        }
      `}</style>
    </>
  );
}