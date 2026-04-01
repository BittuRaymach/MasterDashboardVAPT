// src/app/features/AuthSlice/authSlice.js

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  name: null,
  email: null,
  isAuthenticated: false,
  token: null, // Add token field to the initial state
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action) => {
      const { isAuthenticated, name, email, token } = action.payload;
      state.name = name;
      state.email = email;
      state.isAuthenticated = isAuthenticated;
      state.token = token; // Set token in the state
    },
    logout: (state) => {
      state.name = null;
      state.email = null;
      state.isAuthenticated = false;
      state.token = null; // Clear token on logout
    },
  },
});

export const { setAuth, logout } = authSlice.actions;
export default authSlice.reducer;
