import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../api/axiosConfig";

export const proposeBargain = createAsyncThunk(
  "bargain/propose",
  async ({ productId, offerPrice }) => {
    const res = await axios.post("/bargains/propose", { productId, offerPrice });
    return res.data;
  }
);

export const respondBargain = createAsyncThunk(
  "bargain/respond",
  async ({ id, status, counterOffer }) => {
    const res = await axios.post(`/bargains/respond/${id}`, { status, counterOffer });
    return res.data;
  }
);

export const fetchBuyerBargains = createAsyncThunk(
  "bargain/buyer",
  async () => {
    const res = await axios.get("/bargains/buyer");
    return res.data;
  }
);

export const fetchSellerBargains = createAsyncThunk(
  "bargain/seller",
  async () => {
    const res = await axios.get("/bargains/seller");
    return res.data;
  }
);

const bargainSlice = createSlice({
  name: "bargain",
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(proposeBargain.fulfilled, (state, action) => { state.list.push(action.payload); })
      .addCase(fetchBuyerBargains.fulfilled, (state, action) => { state.list = action.payload; })
      .addCase(fetchSellerBargains.fulfilled, (state, action) => { state.list = action.payload; })
      .addCase(respondBargain.fulfilled, (state, action) => {
        const idx = state.list.findIndex(b => b._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
      });
  },
});

export default bargainSlice.reducer;
