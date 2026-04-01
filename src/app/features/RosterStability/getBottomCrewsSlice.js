import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Helper function to parse crew day-wise disruptions
// Format: "2026-02-27-FO-BOM-FD-Duty-(P) Rest->(A) Standby |"
export const parseCrewData = (changesString) => {
  if (!changesString || changesString.trim() === "") return [];

  return changesString
    .split("|")
    .map((item) => {
      const trimmed = item.trim();
      if (!trimmed) return null;

      const parts = trimmed.split("-");

      if (parts.length >= 7) {
        const date = `${parts[0]}-${parts[1]}-${parts[2]}`.trim(); // ✅ Full date
        const rank = parts[3].trim();
        const base = parts[4].trim();
        const crewType = parts[5].trim();
        const type = parts[6].trim();
        const changes = parts.slice(7).join("-").trim();

        return {
          date,
          rank,
          base,
          crewType,
          type,
          changes,
        };
      }
      return null;
    })
    .filter(Boolean);
};


// Async thunk to fetch Crew Change Distribution data with dynamic filters
export const fetchBottomCrews = createAsyncThunk(
  "bottomCrews/fetchBottomCrews",
  async (filters, { rejectWithValue, signal }) => {
    try {
      // Construct query parameters dynamically from non-empty filters
      const params = new URLSearchParams();
      const filterMap = {
        Base: filters?.Base,
        Rank: filters?.Rank,
        FleetType: filters?.FleetType,
        CrewType: filters?.CrewType,
        CrewStatus: filters?.CrewStatus,
        MonthYear: filters?.MonthYear,
      };

      // Only add non-empty parameters to the query string
      Object.entries(filterMap).forEach(([key, value]) => {
        if (value && value.trim() !== "") {
          params.append(key, value);
        }
      });

      // Make API call with dynamic query parameters and abort signal
      const response = await aixApi.get(
        `/bottomCrews${params.toString() ? `?${params.toString()}` : ""}`,
        {
          signal, // Pass the abort signal to axios
        }
      );

      // Parse the response data
      const rawData = response.data.StabilityKPI || [];

      // Transform and parse the data
      const parsedData = rawData.map((item) => ({
        ID: item.ID,
        Name: item.Name,
        StabilityPercentage: item.StabilityPercentage || 0,
        TotalDisruptions: item.TotalDisruptions || 0,
        CalendarDays: item.CalendarDays || 0,
        DayWiseDisruptions: parseCrewData(item.DayWiseDisruptions),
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
  }
);

const getBottomCrewsSlice = createSlice({
  name: "bottomCrews",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    currentRequestId: undefined,
  },
  reducers: {
    // Optional: Add action to clear error
    clearError: (state) => {
      state.error = null;
    },
    // Optional: Add action to reset state
    resetState: (state) => {
      state.data = [];
      state.status = "idle";
      state.error = null;
      state.currentRequestId = undefined;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBottomCrews.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchBottomCrews.fulfilled, (state, action) => {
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
      .addCase(fetchBottomCrews.rejected, (state, action) => {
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

export const { clearError, resetState } = getBottomCrewsSlice.actions;
export default getBottomCrewsSlice.reducer;