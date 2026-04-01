// redux/fdHeadCountSlice.js
import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Async thunk to fetch FD head count data
export const fetchAepVerification = createAsyncThunk(
  "aepVerification/fetchAepVerification",
  async (_, { rejectWithValue }) => {
    try {
      const response = await aixApi.get(`/getAepVerification`);
      return response.data.AepVerificationData;
    } catch (error) {
      // Handle 502 Bad Gateway specifically
      if (error.code === 'ERR_NETWORK' || error.message.includes('502')) {
        return rejectWithValue({ status: 502 });
      }
      
      // Handle other server errors
      if (error.response?.status >= 500) {
        return rejectWithValue({ status: error.response.status });
      }
      
      const errorMessage = error.response?.data?.message || error.message;
      return rejectWithValue(errorMessage);
    }
  }
);

const aepVerificationSlice = createSlice({
  name: "aepVerification",
  initialState: {
    data: [],
    status: "idle",
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAepVerification.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear previous errors
      })
      .addCase(fetchAepVerification.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchAepVerification.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default aepVerificationSlice.reducer;
