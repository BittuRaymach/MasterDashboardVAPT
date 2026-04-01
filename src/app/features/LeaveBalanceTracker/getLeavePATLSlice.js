import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Async thunk to fetch Trainer Hours data
export const fetchLeavePATL = createAsyncThunk(
  "leavePATL/fetchLeavePATL",
  async (_, { rejectWithValue }) => {
    try {
      const response = await aixApi.get(`/leavePATL`);
      return response.data.LeaveDistribution;
    }  catch (error) {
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

const getLeavePATLSlice = createSlice({
  name: "leavePATL",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null
  },
  reducers: {}, // If no reducers, keep this empty
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeavePATL.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear previous errors
      })
      .addCase(fetchLeavePATL.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchLeavePATL.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default getLeavePATLSlice.reducer;
