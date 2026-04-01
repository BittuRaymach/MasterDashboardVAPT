import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aixApi } from '../../services/api';

// Define the async thunk for updating status
export const fetchDeleteTask = createAsyncThunk(
  'deleteTask/fetchDeleteTask',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await aixApi.delete(`/deleteTask`, {
        headers: {
          'Content-Type': 'application/json',
        },
        data: payload,
      });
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

const deleteTaskSlice = createSlice({
  name: 'deleteTask',
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDeleteTask.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchDeleteTask.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchDeleteTask.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default deleteTaskSlice.reducer;
