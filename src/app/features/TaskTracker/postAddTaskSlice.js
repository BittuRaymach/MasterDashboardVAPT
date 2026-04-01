import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aixApi } from '../../services/api';

// Define the async thunk for posting data
export const fetchPostAddTask = createAsyncThunk(
  'postAddTask/fetchPostAddTask',
  async (taskData, { rejectWithValue }) => {
    try {
      const response = await aixApi.post(`/addTask`, taskData);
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

const postAddTaskSlice = createSlice({
  name: 'postAddTask',
  initialState: {
    data: null,
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPostAddTask.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchPostAddTask.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchPostAddTask.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default postAddTaskSlice.reducer;