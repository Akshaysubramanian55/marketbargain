import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../api/axiosConfig"; 
export const getCart = createAsyncThunk("cart/getCart", async () => {
  const res = await axios.get("/cart"); 
  return res.data.items || [];
});

export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async ({ productId, quantity }) => {
    const res = await axios.post("/cart", { productId, quantity });
    return res.data.items || [];
  }
);

export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async (productId) => {
    const res = await axios.delete(`/cart/${productId}`);
    return res.data.items || [];
  }
);

export const checkout = createAsyncThunk("cart/checkout", async () => {
  const res = await axios.post("/checkout");
  return res.data;
});

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getCart.fulfilled, (state, action) => { state.items = action.payload; })
      .addCase(addToCart.fulfilled, (state, action) => { state.items = action.payload; })
      .addCase(removeFromCart.fulfilled, (state, action) => { state.items = action.payload; })
      .addCase(checkout.fulfilled, (state) => { state.items = []; });
  },
});

export default cartSlice.reducer;
