import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aixApi } from '../../services/api';

// Define the async thunk for fetching data
export const fetchGetTaskUserAccess = createAsyncThunk(
  'getTaskUserAccess/fetchGetTaskUserAccess',
  async (email, { rejectWithValue }) => {
    try {
      const response = await aixApi.get(`/getTaskUserAccess?Email=${email}`);
      return response.data.TaskUserAccess;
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
const getTaskUserAccessSlice = createSlice({
  name: 'getTaskUserAccess',
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGetTaskUserAccess.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear previous errors
      })
      .addCase(fetchGetTaskUserAccess.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchGetTaskUserAccess.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default getTaskUserAccessSlice.reducer;