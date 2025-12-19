import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../featutes/auth/authSlice';

export default function Navbar() {
  const { user } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const nav = useNavigate();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link className="navbar-logo" to="/">Market</Link>
        <Link to="/">Home</Link>
        {user?.role === 'seller' && <Link to="/seller">Seller</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        <Link to="/cart">Cart</Link>

        {/* 👇 New Button for Prediction */}
        <button 
          className="btn-predict" 
          onClick={() => nav('/predict')}
        >
          Prediction
        </button>
      </div>

      <div className="navbar-right">
        {user ? (
          <>
            <span className="navbar-user">Hi, {user.name}</span>
            <button 
              className="btn-logout" 
              onClick={() => { dispatch(logout()); nav('/login'); }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
