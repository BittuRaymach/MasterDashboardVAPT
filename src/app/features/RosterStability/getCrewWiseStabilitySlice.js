import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Helper to parse DayWiseDisruptions pipe-separated string
// Format: "2026-02-27-FO-CCJ-FD-Duty-(P) Weekly Off->(A) Ground Training | ..."
export const parseDayWiseDisruptions = (raw) => {
  if (!raw || raw.trim() === "") return [];

  return raw
    .split("|")
    .map((chunk) => {
      chunk = chunk.trim();

      const date = chunk.substring(0, 10); // "2026-02-27"
      const rest = chunk.substring(11); // "FO-CCJ-FD-Duty-(P) Weekly Off->(A) Ground Training"
      const parts = rest.split("-");

      const rank = parts[0] ?? "";
      const base = parts[1] ?? "";
      const crewType = parts[2] ?? "";
      const type = parts[3] ?? "";

      const changes = parts.slice(4).join("-"); // "(P) Weekly Off->(A) Ground Training"

      return { date, rank, base, crewType, type, changes };
    })
    .filter((d) => d.date && d.type);
};

// Async thunk to fetch Crew Wise Stability data with dynamic filters
export const fetchCrewWiseStability = createAsyncThunk(
  "crewWiseStability/fetchCrewWiseStability",
  async (filters, { rejectWithValue, signal }) => {
    try {
      const params = new URLSearchParams();
      const filterMap = {
        Base: filters.Base,
        Rank: filters.Rank,
        FleetType: filters.FleetType,
        CrewType: filters.CrewType,
        CrewStatus: filters.CrewStatus,
        MonthYear: filters.MonthYear,
      };

      Object.entries(filterMap).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await aixApi.get(
        `/crewWiseStability?${params.toString()}`,
        { signal },
      );

      const rawData = response.data.StabilityCrewWise || [];

      const parsedData = rawData.map((item) => ({
        id: item.ID,
        name: item.Name,
        fleetType: item.Fleettype,
        stabilityScore: item.StabilityPercentage,
        fleetAverage: item.FleetAverage,
        belowFleetAverage: item.BelowFleetAverage,
        consecutiveDays: item.MaxConsecutiveDays,
        totalDisruptions: item.TotalDisruptions,
        totalPlannedActivities: item.TotalPlannedActivities,
        disruptions: parseDayWiseDisruptions(item.DayWiseDisruptions),
      }));

      return parsedData;
    } catch (error) {
      if (error.name === "AbortError" || error.code === "ERR_CANCELED") {
        return rejectWithValue({ aborted: true });
      }
      if (error.code === "ERR_NETWORK" || error.message.includes("502")) {
        return rejectWithValue({ status: 502 });
      }
      if (error.response?.status >= 500) {
        return rejectWithValue({ status: error.response.status });
      }
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

const crewWiseStabilitySlice = createSlice({
  name: "crewWiseStability",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCrewWiseStability.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchCrewWiseStability.fulfilled, (state, action) => {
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
      .addCase(fetchCrewWiseStability.rejected, (state, action) => {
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

export default crewWiseStabilitySlice.reducer;
