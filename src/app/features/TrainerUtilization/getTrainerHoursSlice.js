import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { aixApi } from "../../services/api";

// Async thunk to fetch Trainer Hours data
export const fetchTrainerHours = createAsyncThunk(
  "trainerHours/fetchTrainerHours",
  async (_, { rejectWithValue }) => {
    try {
      const response = await aixApi.get(`/getTrainerHours`);
      return response.data.trainerHours;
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

const getTrainerHoursSlice = createSlice({
  name: "trainerHours",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {}, // If no reducers, keep this empty
  extraReducers: (builder) => {
    builder
      .addCase(fetchTrainerHours.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear previous errors
      })
      .addCase(fetchTrainerHours.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchTrainerHours.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default getTrainerHoursSlice.reducer;
