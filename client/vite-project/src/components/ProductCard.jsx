import React from 'react';
import { Link } from 'react-router-dom';

export default function ProductCard({ item }) {
  return (
    <>
      <style>{`
        .product-card {
          position: relative;
          background: white;
          border-radius: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          overflow: hidden;
          border: 1px solid #f3f4f6;
          transition: all 0.3s ease;
        }

        .product-card:hover {
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          transform: translateY(-2px);
        }

        .product-card:hover .product-card-border {
          opacity: 1;
        }

        .product-card-border {
          position: absolute;
          inset: 0;
          border: 2px solid #3b82f6;
          border-radius: 16px;
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
          z-index: 10;
        }

        .product-card-img-container {
          position: relative;
          width: 100%;
          padding-bottom: 100%;
          background: #f9fafb;
          overflow: hidden;
        }

        .product-card-img {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .product-card:hover .product-card-img {
          transform: scale(1.1);
        }

        .product-card-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          color: white;
          z-index: 5;
        }

        .badge-in-stock {
          background-color: #10b981;
        }

        .badge-low-stock {
          background-color: #f97316;
        }

        .badge-out-of-stock {
          background-color: #ef4444;
        }

        .product-card-content {
          padding: 16px;
        }

        .product-card-name {
          font-size: 18px;
          font-weight: 600;
          color: #111827;
          margin: 0 0 12px 0;
          min-height: 56px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color 0.2s ease;
        }

        .product-card:hover .product-card-name {
          color: #2563eb;
        }

        .product-card-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .product-card-price-wrapper {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .product-card-price {
          font-size: 24px;
          font-weight: 700;
          color: #111827;
          margin: 0;
        }

        .product-card-qty {
          font-size: 14px;
          color: #6b7280;
          margin: 0;
        }

        .product-card-link {
          display: block;
          width: 100%;
          background: #2563eb;
          color: white;
          text-align: center;
          font-weight: 500;
          padding: 12px;
          border-radius: 8px;
          text-decoration: none;
          transition: all 0.2s ease;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }

        .product-card-link:hover {
          background: #1d4ed8;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
      `}</style>

      <div className="product-card">
        <div className="product-card-border"></div>
        
        {/* Image Container */}
        <div className="product-card-img-container">
          <img
            src={item.images?.[0] ? `http://localhost:5000${item.images[0]}` : 'https://via.placeholder.com/400'}
            alt={item.name}
            className="product-card-img"
          />
          
          {/* Stock Badge */}
          {item.quantity <= 5 && item.quantity > 0 && (
            <div className="product-card-badge badge-low-stock">
              Only {item.quantity} left
            </div>
          )}
          {item.quantity === 0 && (
            <div className="product-card-badge badge-out-of-stock">
              Out of Stock
            </div>
          )}
          {item.quantity > 5 && (
            <div className="product-card-badge badge-in-stock">
              In Stock
            </div>
          )}
        </div>

        {/* Content */}
        <div className="product-card-content">
          <h4 className="product-card-name">{item.name}</h4>

          <div className="product-card-info">
            <div className="product-card-price-wrapper">
              <p className="product-card-price">₹{item.price.toLocaleString()}</p>
              <p className="product-card-qty">Available: {item.quantity} units</p>
            </div>
          </div>

          <Link className="product-card-link" to={`/product/${item._id}`}>
            View Details
          </Link>
        </div>
      </div>
    </>
  );
}