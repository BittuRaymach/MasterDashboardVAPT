import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aixApi } from '../../services/api';

// Define the async thunk for fetching data
export const fetchInefficiencyCost = createAsyncThunk(
  'inefficiencyCost/fetchInefficiencyCost',
  async (statType, { rejectWithValue }) => {
    try {
      const response = await aixApi.get(`/inefficiency?statType=${statType}`);
      return response.data.Inefficiency;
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

// Create a slice
const InefficiencyCostSlice = createSlice({
  name: 'inefficiencyCost',
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInefficiencyCost.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear previous errors
      })
      .addCase(fetchInefficiencyCost.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchInefficiencyCost.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default InefficiencyCostSlice.reducer;