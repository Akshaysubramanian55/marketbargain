import React from 'react';
import { useDispatch } from 'react-redux';
import { checkout } from '../featutes/cart/cartSlice';
import { useNavigate } from 'react-router-dom';
import '../App.css';

export default function Checkout(){
  const dispatch = useDispatch();
  const nav = useNavigate();

  const doCheckout = async () => {
    try {
      await dispatch(checkout()).unwrap();
      alert('Order placed');
      nav('/');
    } catch (err) {
      alert('Checkout failed');
    }
  };

  return (
    <div className="checkout-container">
      <h2 className="page-title">Checkout</h2>
      <p className="checkout-info">
        This is a minimal checkout (no payment gateway).  
        It will create an order and clear the cart.
      </p>
      <button className="btn-confirm" onClick={doCheckout}>
        Confirm Order
      </button>
    </div>
  );
}
