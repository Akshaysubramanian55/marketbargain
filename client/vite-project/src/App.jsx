import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductDetails from './pages/ProductDetails';
import SellerDashboard from './pages/sellerDashboard';
import AddProduct from './pages/AddProduvt';
import AdminDashboard from './pages/AdminDashboard';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import PricePrediction from './components/PricePredediction';
import './App.css'

export default function App(){
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/product/:id" element={<ProductDetails/>} />
        <Route path="/seller" element={<SellerDashboard/>} />
        <Route path="/seller/add" element={<AddProduct/>} />
        <Route path="/admin" element={<AdminDashboard/>} />
        <Route path="/cart" element={<CartPage/>} />
        <Route path="/checkout" element={<Checkout/>} />
        <Route path="/predict" element={<PricePrediction />} />
      </Routes>
    </BrowserRouter>
  );
}
