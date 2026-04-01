import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aixApi } from '../../services/api';

// Define the async thunk for updating status
export const fetchUpdateStatus = createAsyncThunk(
  'updateStatus/fetchUpdateStatus',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await aixApi.put(`/updateStatus`, payload);
      return response.data;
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

const updateStatusSlice = createSlice({
  name: 'updateStatus',
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUpdateStatus.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUpdateStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchUpdateStatus.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default updateStatusSlice.reducer;
