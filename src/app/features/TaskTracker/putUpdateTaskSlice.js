import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aixApi } from '../../services/api';

// Define the async thunk for updating a task
export const fetchUpdateTask = createAsyncThunk(
  'putUpdateTask/fetchUpdateTask',
  async (taskPayload, { rejectWithValue }) => {
    try {
      const response = await aixApi.put(`/updateTask`, taskPayload);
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

const putUpdateTaskSlice = createSlice({
  name: 'putUpdateTask',
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUpdateTask.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUpdateTask.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchUpdateTask.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default putUpdateTaskSlice.reducer;