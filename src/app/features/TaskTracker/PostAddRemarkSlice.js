import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { aixApi } from "../../services/api";

// Define the async thunk for posting a remark
export const fetchPostAddRemark = createAsyncThunk(
  "postAddRemark/fetchPostAddRemark",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await aixApi.post(`/addRemark`, payload);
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

const PostAddRemarkSlice = createSlice({
  name: "postAddRemark",
  initialState: {
    data: null,
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPostAddRemark.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchPostAddRemark.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchPostAddRemark.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default PostAddRemarkSlice.reducer;
