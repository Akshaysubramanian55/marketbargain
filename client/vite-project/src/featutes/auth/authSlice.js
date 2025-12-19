import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../api/axiosConfig';

const tokenLS = localStorage.getItem('token');
const userLS = localStorage.getItem('user');

export const register = createAsyncThunk('auth/register', async (data, thunkAPI) => {
  const res = await axios.post('/auth/register', data);
  return res.data;
});
export const login = createAsyncThunk('auth/login', async (data) => {
  const res = await axios.post('/auth/login', data);
  return res.data;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: tokenLS || null,
    user: userLS ? JSON.parse(userLS) : null,
    status: 'idle',
    error: null
  },
  reducers: {
    logout: (state) => {
      state.token = null;
      state.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      })
      .addCase(login.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
