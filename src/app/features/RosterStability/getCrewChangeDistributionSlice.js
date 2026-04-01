import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Helper function to parse crew data from pipe-separated string
// Format: "ID-Name-Count | ID-Name-Count | ..."
export const parseCrewData = (changesString) => {
  if (!changesString || changesString.trim() === "") return [];

  return changesString
    .split("|")
    .map((item) => {
      const trimmed = item.trim();
      const parts = trimmed.split("-");

      if (parts.length >= 3) {
        const id = parts[0].trim();
        const count = parts[parts.length - 1].trim();
        const name = parts.slice(1, -1).join("-").trim();

        return { id, name, count: parseInt(count, 10) || 0 };
      }
      return null;
    })
    .filter(Boolean);
};

// Helper function to parse base data from pipe-separated string
// Format: "BaseName-Count-Percentage | BaseName-Count-Percentage | ..."
export const parseBaseData = (top5BasesString) => {
  if (!top5BasesString || top5BasesString.trim() === "") return [];

  return top5BasesString
    .split("|")
    .map((item) => {
      const trimmed = item.trim();
      const parts = trimmed.split("-");

      if (parts.length >= 3) {
        const baseName = parts[0].trim();
        const count = parseInt(parts[1].trim(), 10) || 0;
        const percentage = parseFloat(parts[2].trim()) || 0;

        return { baseName, count, percentage };
      }
      return null;
    })
    .filter(Boolean);
};

// Async thunk to fetch Crew Change Distribution data with dynamic filters
export const fetchCrewChangeDistribution = createAsyncThunk(
  "crewChangeDistribution/fetchCrewChangeDistribution",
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
      const response = await aixApi.get(
        `/crewChangeDistribution?${params.toString()}`,
        {
          signal, // Pass the abort signal to axios
        },
      );

      // Parse the response data
      const rawData = response.data.StabilityKPI || [];

      // Transform and parse the data
      const parsedData = rawData.map((item) => ({
        changeType: item.ChangeType,
        changes: parseCrewData(item.Changes),
        monthYear: item.MonthYear,
        top5Bases: parseBaseData(item.Top5Bases),
        totalCount: item.TotalCount || 0,
      }));

      return parsedData;
    } catch (error) {
      // Check if request was aborted
      if (error.name === "AbortError" || error.code === "ERR_CANCELED") {
        return rejectWithValue({ aborted: true });
      }

      // Handle 502 Bad Gateway specifically
      if (error.code === "ERR_NETWORK" || error.message.includes("502")) {
        return rejectWithValue({ status: 502 });
      }

      // Handle other server errors
      if (error.response?.status >= 500) {
        return rejectWithValue({ status: error.response.status });
      }

      const errorMessage = error.response?.data?.message || error.message;
      return rejectWithValue(errorMessage);
    }
  },
);

const getCrewChangeDistributionSlice = createSlice({
  name: "crewChangeDistribution",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {}, // If no reducers, keep this empty
  extraReducers: (builder) => {
    builder
      .addCase(fetchCrewChangeDistribution.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchCrewChangeDistribution.fulfilled, (state, action) => {
        const { requestId } = action.meta;
        if (
          state.status === "loading" &&
          state.currentRequestId === requestId
        ) {
          state.status = "succeeded";
          state.data = action.payload;
          state.currentRequestId = undefined;
        }
      })
      .addCase(fetchCrewChangeDistribution.rejected, (state, action) => {
        const { requestId } = action.meta;
        if (
          state.status === "loading" &&
          state.currentRequestId === requestId
        ) {
          state.status = "failed";
          state.error = action.payload;
          state.currentRequestId = undefined;
        }
      });
  },
});

export default getCrewChangeDistributionSlice.reducer;
