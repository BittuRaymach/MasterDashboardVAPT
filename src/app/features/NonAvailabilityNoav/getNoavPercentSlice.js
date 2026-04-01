import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Async thunk to fetch Trainer Hours data with dynamic filters
export const fetchNoavPercent = createAsyncThunk(
  "noavpercent/fetchNoavPercent",
  async (filters, { rejectWithValue }) => {
    try {
      // Construct query parameters dynamically from non-empty filters
      const params = new URLSearchParams();
      const filterMap = {
        Base: filters.Base,
        Rank: filters.Rank,
        FleetType: filters.FleetType,
        CrewType: filters.CrewType,
        CrewStatus: filters.CrewStatus,
        ActivityTypeCode: filters.ActivityTypeCode,
        DutyGroup: filters.DutyGroup,
        StartDate: filters.StartDate,
        EndDate: filters.EndDate,
      };

      // Only add non-empty parameters to the query string
      Object.entries(filterMap).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });

      // Make API call with dynamic query parameters
      const response = await aixApi.get(`/getNoavPercent?${params.toString()}`);
      return response.data.noavpercentage;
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

const getNoavPercentSlice = createSlice({
  name: "noavpercent",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {}, // If no reducers, keep this empty
  extraReducers: (builder) => {
    builder
      .addCase(fetchNoavPercent.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear previous errors
      })
      .addCase(fetchNoavPercent.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchNoavPercent.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default getNoavPercentSlice.reducer;