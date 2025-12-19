import React, { useState } from 'react';
import axios from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';

export default function AddProduct(){
  const [name,setName]=useState('');
  const [desc,setDesc]=useState('');
  const [price,setPrice]=useState('');
  const [qty,setQty]=useState('');
  const [category,setCategory]=useState('');
  const [images,setImages]=useState([]);
  const nav = useNavigate();

  const handleFiles = (e) => setImages(e.target.files);

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', name);
    fd.append('description', desc);
    fd.append('price', price);
    fd.append('quantity', qty);
    fd.append('category', category);
    for (let i=0;i<images.length;i++) fd.append('images', images[i]);

    try {
      await axios.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' }});
      alert('Product added (awaiting approval)');
      nav('/seller');
    } catch (err) { alert(err?.response?.data?.message || 'Error'); }
  };

  return (
    <>
      <div className="add-product-container">
        <div className="add-product-wrapper">
          <form onSubmit={submit} className="add-product-form">
            <h2 className="add-product-title">Add New Product</h2>
            
            <div className="input-group">
              <label className="input-label">Product Name</label>
              <input 
                className="form-input"
                placeholder="Enter product name" 
                value={name} 
                onChange={e=>setName(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea 
                className="form-textarea"
                placeholder="Describe your product" 
                value={desc} 
                onChange={e=>setDesc(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Price</label>
              <input 
                className="form-input"
                placeholder="₹ 0.00" 
                type="number"
                step="0.01"
                value={price} 
                onChange={e=>setPrice(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Quantity</label>
              <input 
                className="form-input"
                placeholder="Available quantity" 
                type="number"
                value={qty} 
                onChange={e=>setQty(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Category</label>
              <input 
                className="form-input"
                placeholder="e.g., Electronics, Clothing" 
                value={category} 
                onChange={e=>setCategory(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Product Images</label>
              <input 
                className="form-file-input"
                type="file" 
                multiple 
                accept="image/*" 
                onChange={handleFiles}
                required
              />
            </div>

            <button type="submit" className="btn-submit">
              Add Product
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .add-product-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }

        .add-product-wrapper {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          padding: 40px;
          width: 100%;
          max-width: 600px;
          backdrop-filter: blur(10px);
        }

        .add-product-form {
          width: 100%;
        }

        .add-product-title {
          font-size: 32px;
          font-weight: 700;
          color: #2d3748;
          margin-bottom: 30px;
          text-align: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .input-group {
          margin-bottom: 20px;
        }

        .input-label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #4a5568;
          margin-bottom: 8px;
        }

        .form-input {
          width: 100%;
          padding: 14px 16px;
          font-size: 15px;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          outline: none;
          transition: all 0.3s ease;
          background-color: #fff;
          box-sizing: border-box;
          font-family: inherit;
        }

        .form-input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .form-textarea {
          width: 100%;
          padding: 14px 16px;
          font-size: 15px;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          outline: none;
          transition: all 0.3s ease;
          background-color: #fff;
          min-height: 120px;
          resize: vertical;
          font-family: inherit;
          box-sizing: border-box;
        }

        .form-textarea:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .form-file-input {
          width: 100%;
          padding: 14px 16px;
          font-size: 15px;
          border: 2px dashed #e2e8f0;
          border-radius: 10px;
          outline: none;
          transition: all 0.3s ease;
          background-color: #f7fafc;
          cursor: pointer;
          box-sizing: border-box;
        }

        .form-file-input:hover {
          border-color: #667eea;
          background-color: #edf2f7;
        }

        .form-file-input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .btn-submit {
          width: 100%;
          padding: 16px;
          font-size: 16px;
          font-weight: 600;
          color: #fff;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 10px;
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .btn-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
        }

        .btn-submit:active {
          transform: translateY(0);
        }

        @media (max-width: 768px) {
          .add-product-wrapper {
            padding: 30px 20px;
          }

          .add-product-title {
            font-size: 26px;
          }
        }
      `}</style>
    </>
  );
}