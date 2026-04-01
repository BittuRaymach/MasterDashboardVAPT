import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { aixApi } from "../../services/api";

// Define the async thunk for fetching data
export const fetchGetUserAccess = createAsyncThunk(
  "getUserAccess/fetchGetUserAccess",
  async (email, { rejectWithValue }) => {
    try {
      const response = await aixApi.get(`/getUserAccess?Email=${email}`);
      return response.data.UserAccess;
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
const getUserAccessSlice = createSlice({
  name: "getUserAccess",
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGetUserAccess.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear previous errors
      })
      .addCase(fetchGetUserAccess.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchGetUserAccess.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default getUserAccessSlice.reducer;
