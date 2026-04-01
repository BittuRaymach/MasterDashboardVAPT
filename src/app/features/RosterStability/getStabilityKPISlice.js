import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Async thunk to fetch Trainer Hours data with dynamic filters
export const fetchStabilityKPI = createAsyncThunk(
  "stabilityKPI/fetchStabilityKPI",
  async (filters, { rejectWithValue, signal }) => {
    try {
      // Construct query parameters dynamically from non-empty filters
      const params = new URLSearchParams();
      const filterMap = {
        Base: filters.Base,
        Rank: filters.Rank,
        FleetType: filters.FleetType,
        CrewType: filters.CrewType,
        CrewStatus: filters.CrewStatus,
        MonthYear: filters.MonthYear,
      };

      // Only add non-empty parameters to the query string
      Object.entries(filterMap).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });

      // Make API call with dynamic query parameters and abort signal
      const response = await aixApi.get(`/stabilityKPI?${params.toString()}`, {
        signal, // Pass the abort signal to axios
      });
      return response.data.StabilityKPI;
    } catch (error) {
      // Check if request was aborted
      if (error.name === 'AbortError' || error.code === 'ERR_CANCELED') {
        return rejectWithValue({ aborted: true });
      }
      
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

const getStabilityKPISlice = createSlice({
  name: "stabilityKPI",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {}, // If no reducers, keep this empty
  extraReducers: (builder) => {
    builder
      .addCase(fetchStabilityKPI.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchStabilityKPI.fulfilled, (state, action) => {
        const { requestId } = action.meta;
        if (state.status === "loading" && state.currentRequestId === requestId) {
          state.status = "succeeded";
          state.data = action.payload;
          state.currentRequestId = undefined;
        }
      })
      .addCase(fetchStabilityKPI.rejected, (state, action) => {
        const { requestId } = action.meta;
        if (state.status === "loading" && state.currentRequestId === requestId) {
          state.status = "failed";
          state.error = action.payload;
          state.currentRequestId = undefined;
        }
      });
  },
});

export default getStabilityKPISlice.reducer;