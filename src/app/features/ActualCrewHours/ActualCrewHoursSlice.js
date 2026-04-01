import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aixApi } from '../../services/api';

// Define the async thunk for fetching data
export const fetchActualCrewHours = createAsyncThunk(
  'actualCrewHours/fetchActualCrewHours',
  async (statType, { rejectWithValue }) => {
    try {
      const response = await aixApi.get(`/hoursDistribution?statType=${statType}`);
      return response.data.HourDistribution;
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
const ActualCrewHoursSlice = createSlice({
  name: 'actualCrewHours',
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActualCrewHours.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear previous errors
      })
      .addCase(fetchActualCrewHours.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchActualCrewHours.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default ActualCrewHoursSlice.reducer;