import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../featutes/auth/authSlice';
import productReducer from '../featutes/products/productSlice';
import cartReducer from '../featutes/cart/cartSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer
  }
});
