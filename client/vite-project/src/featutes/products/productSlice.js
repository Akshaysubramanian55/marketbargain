import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axiosConfig';

export const fetchProducts = createAsyncThunk('products/fetch', async () => {
  const res = await axios.get('/products');
  return res.data;
});

export const fetchAllProductsAdmin = createAsyncThunk('products/fetchAll', async () => {
  const res = await axios.get('/products/all');
  return res.data;
});

export const addProduct = createAsyncThunk('products/add', async ({ formData }) => {
  const res = await axios.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
  return res.data;
});

export const approveProduct = createAsyncThunk('products/approve', async (id) => {
  const res = await axios.post(`/products/${id}/approve`);
  return res.data;
});

const slice = createSlice({
  name: 'products',
  initialState: { list: [], all: [], status: 'idle' },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.fulfilled, (s, a) => { s.list = a.payload; })
      .addCase(fetchAllProductsAdmin.fulfilled, (s, a) => { s.all = a.payload; })
      .addCase(addProduct.fulfilled, (s,a) => { s.all.push(a.payload); });
  }
});

export default slice.reducer;
