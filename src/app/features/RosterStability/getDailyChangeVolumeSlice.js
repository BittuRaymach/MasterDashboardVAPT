import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Helper to parse Disruptions string: "Base-268-40.61 | Duty-354-53.64 | Time-38-5.76"
const parseDisruptions = (str) => {
  if (!str) return [];
  return str.split(" | ").map((item) => {
    const [typename, count, percentage] = item.split("-");
    return {
      typename,
      count: parseInt(count, 10) || 0,
      percentage: parseFloat(percentage) || 0,
    };
  });
};

// Helper to parse CrewChanges string: " 01008564-Osmond Dmello,Base,(P)DEL->(A)VNS | ..."
const parseCrewChanges = (str) => {
  if (!str) return [];
  return str.split(" | ").map((item) => {
    const parts = item.split(",");
    const idNamePart = parts[0]?.trim() || "";
    // Handle "ID-Name" or just "ID"
    let id = idNamePart;
    let name = "Unknown";
    if (idNamePart.includes("-")) {
      const splitIdx = idNamePart.indexOf("-");
      id = idNamePart.substring(0, splitIdx).trim();
      name = idNamePart.substring(splitIdx + 1).trim();
    }
    
    return {
      id,
      name,
      type: parts[1]?.trim() || "",
      changes: parts[2]?.trim() || "",
    };
  });
};

// Async thunk to fetch Trainer Hours data with dynamic filters
export const fetchDailyChangeVolume = createAsyncThunk(
  "dailyChangeVolume/fetchDailyChangeVolume",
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
      const response = await aixApi.get(`/dailyChangeVolume?${params.toString()}`, {
        signal, // Pass the abort signal to axios
      });
      
      // Process the data if it's an array or a single object with daily data
      // Assuming the API returns an array of daily objects as shown in the request
      const rawData = response.data.StabilityKPI || response.data;
      
      if (Array.isArray(rawData)) {
        return rawData.map(item => ({
          ...item,
          parsedDisruptions: parseDisruptions(item.Disruptions),
          parsedCrewChanges: parseCrewChanges(item.CrewChanges)
        }));
      } else if (rawData && typeof rawData === 'object') {
        // If it's a single object (e.g. for a specific day)
        return [{
          ...rawData,
          parsedDisruptions: parseDisruptions(rawData.Disruptions),
          parsedCrewChanges: parseCrewChanges(rawData.CrewChanges)
        }];
      }

      return [];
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

const getDailyChangeVolumeSlice = createSlice({
  name: "dailyChangeVolume",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {}, // If no reducers, keep this empty
  extraReducers: (builder) => {
    builder
      .addCase(fetchDailyChangeVolume.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchDailyChangeVolume.fulfilled, (state, action) => {
        const { requestId } = action.meta;
        if (state.status === "loading" && state.currentRequestId === requestId) {
          state.status = "succeeded";
          state.data = action.payload;
          state.currentRequestId = undefined;
        }
      })
      .addCase(fetchDailyChangeVolume.rejected, (state, action) => {
        const { requestId } = action.meta;
        if (state.status === "loading" && state.currentRequestId === requestId) {
          state.status = "failed";
          state.error = action.payload;
          state.currentRequestId = undefined;
        }
      });
  },
});

export default getDailyChangeVolumeSlice.reducer;