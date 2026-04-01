import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Helper function to parse crew data from categorized string
// Format: "Time:ID-Name-Count, ID-Name-Count | Base:ID-Name-Count, ... | Duty:..."
export const parseCrewData = (changesString) => {
  if (!changesString) return { Time: [], Base: [], Duty: [] };
  if (typeof changesString === "object" && !Array.isArray(changesString))
    return changesString;
  if (typeof changesString !== "string" || changesString.trim() === "")
    return { Time: [], Base: [], Duty: [] };

  const result = { Time: [], Base: [], Duty: [] };

  changesString.split("|").forEach((categoryGroup) => {
    const splitIdx = categoryGroup.indexOf(":");
    if (splitIdx === -1) return;

    let categoryTarget = categoryGroup.substring(0, splitIdx).trim(); // "Time", "Base", or "Duty"
    if (categoryTarget === "Tme") categoryTarget = "Time"; // Fix typical API typo

    const dataStr = categoryGroup.substring(splitIdx + 1).trim();

    if (!result[categoryTarget]) result[categoryTarget] = [];

    if (dataStr) {
      dataStr.split(",").forEach((item) => {
        const parts = item.trim().split("-");
        if (parts.length >= 3) {
          const id = parts[0].trim();
          const countStr = parts[parts.length - 1].trim();
          const name = parts.slice(1, -1).join("-").trim();
          result[categoryTarget].push({
            id,
            name,
            count: parseInt(countStr, 10) || 0,
          });
        }
      });
    }
  });

  return result;
};

// Helper function to parse base data from categorized string
// Format: "Time:BaseName-Count-Percentage, ... | Base:... | Duty:..."
export const parseBaseData = (top5BasesString) => {
  if (!top5BasesString) return { Time: [], Base: [], Duty: [] };
  if (typeof top5BasesString === "object" && !Array.isArray(top5BasesString))
    return top5BasesString;
  if (typeof top5BasesString !== "string" || top5BasesString.trim() === "")
    return { Time: [], Base: [], Duty: [] };

  const result = { Time: [], Base: [], Duty: [] };

  top5BasesString.split("|").forEach((categoryGroup) => {
    const splitIdx = categoryGroup.indexOf(":");
    if (splitIdx === -1) return;

    let categoryTarget = categoryGroup.substring(0, splitIdx).trim(); // "Time", "Base", or "Duty"
    if (categoryTarget === "Tme") categoryTarget = "Time"; // Fix typical API typo

    const dataStr = categoryGroup.substring(splitIdx + 1).trim();

    if (!result[categoryTarget]) result[categoryTarget] = [];

    if (dataStr) {
      dataStr.split(",").forEach((item) => {
        const parts = item.trim().split("-");
        if (parts.length >= 3) {
          const baseName = parts[0].trim();
          const countStr = parts[1].trim();
          const percentageStr = parts[2].trim();
          result[categoryTarget].push({
            baseName,
            count: parseInt(countStr, 10) || 0,
            percentage: parseFloat(percentageStr) || 0,
          });
        }
      });
    }
  });

  return result;
};

// Async thunk to fetch Crew Change Distribution data with dynamic filters
export const fetchDisruptionTypeBreakDown = createAsyncThunk(
  "disruptionTypeBreakDown/fetchDisruptionTypeBreakDown",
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
        `/disruptionTypeBreakDown?${params.toString()}`,
        {
          signal, // Pass the abort signal to axios
        },
      );

      // Parse the response data
      const rawData = response.data.StabilityKPI || [];

      // Transform and parse the data
      const parsedData = rawData.map((item) => {
        // Construct the expected piped string format from the split keys
        const combinedCrewString = [
          item.TimeEffectedCrew,
          item.BaseEffectedCrew,
          item.DutyEffectedCrew,
        ]
          .filter(Boolean)
          .join(" | ");

        return {
          BaseDisruptionTypeBreakDown: item.BaseDisruptionTypeBreakDown,
          BaseReassignment: item.BaseReassignment,
          DutyDisruptionTypeBreakDown: item.DutyDisruptionTypeBreakDown,
          OtherDuty: item.OtherDuty,
          TimeChanges: item.TimeChanges,
          TimeDisruptionTypeBreakDown: item.TimeDisruptionTypeBreakDown,
          MostEffectedCrew: parseCrewData(combinedCrewString),
          MonthYear: item.MonthYear,
          Top5BaseDisruptions:
            typeof item.Top5BaseDisruptions === "string"
              ? parseBaseData(item.Top5BaseDisruptions)
              : item.Top5BaseDisruptions,
          Total: item.Total || 0,
        };
      });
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

const getDisruptionTypeBreakDownSlice = createSlice({
  name: "disruptionTypeBreakDown",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {}, // If no reducers, keep this empty
  extraReducers: (builder) => {
    builder
      .addCase(fetchDisruptionTypeBreakDown.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchDisruptionTypeBreakDown.fulfilled, (state, action) => {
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
      .addCase(fetchDisruptionTypeBreakDown.rejected, (state, action) => {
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

export default getDisruptionTypeBreakDownSlice.reducer;
