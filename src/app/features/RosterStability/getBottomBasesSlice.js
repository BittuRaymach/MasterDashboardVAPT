import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

/* ----------------------------- Helper Functions ----------------------------- */

// Generic parser for CrewType, DisruptionType, Fleet, Rank, BaseStability
export const parseKeyValueData = (input, type) => {
  if (!input || input.trim() === "") return [];

  return input
    .split("|")
    .map((item) => {
      const parts = item.trim().split("-");
      if (parts.length < 2) return null;

      switch (type) {
        case "CrewType":
          return {
            crewType: parts[0].trim(),
            crewTypeCount: parseInt(parts[1], 10),
            crewTypePercentage: parseFloat(parts[2]),
          };
        case "DisruptionType":
          return {
            disruptionType: parts[0].trim(),
            disruptionTypeCount: parseInt(parts[1], 10),
            disruptionTypePercentage: parseFloat(parts[2]),
          };
        case "Fleet":
          return {
            fleetType: parts[0].trim(),
            fleetTypeCount: parseInt(parts[1], 10),
            fleetTypePercentage: parseFloat(parts[2]),
          };
        case "Rank":
          return {
            rank: parts[0].trim(),
            rankCount: parseInt(parts[1], 10),
            rankStability: parseFloat(parts[2]),
            rankAvg: parseFloat(parts[3]),
          };
        case "BaseStability":
          return {
            base: parts[0].trim(),
            stabilityPercentage: parseFloat(parts[1]),
            disruptionCount: parseInt(parts[2], 10),
          };
        default:
          return null;
      }
    })
    .filter(Boolean);
};

/* ----------------------------- Async Thunk ----------------------------- */

export const fetchBottomBases = createAsyncThunk(
  "bottomBases/fetchBottomBases",
  async (filters, { rejectWithValue, signal }) => {
    try {
      const params = new URLSearchParams();
      const filterMap = {
        Base: filters?.Base,
        Rank: filters?.Rank,
        FleetType: filters?.FleetType,
        CrewType: filters?.CrewType,
        CrewStatus: filters?.CrewStatus,
        MonthYear: filters?.MonthYear,
      };

      Object.entries(filterMap).forEach(([key, value]) => {
        if (value && value.trim() !== "") {
          params.append(key, value);
        }
      });

      const response = await aixApi.get(
        `/bottomBases${params.toString() ? `?${params.toString()}` : ""}`,
        { signal },
      );

      const rawData = response.data.StabilityKPI || [];

      return rawData.map((item) => ({
        Base: item.Base,
        BaseStabilitySortValue: item.BaseStabilitySortValue,
        MonthYear: item.MonthYear,
        BaseStability: parseKeyValueData(item.BaseStability, "BaseStability"),
        CrewType: parseKeyValueData(item.CrewType, "CrewType"),
        DisruptionType: parseKeyValueData(
          item.DisruptionType,
          "DisruptionType",
        ),
        Fleet: parseKeyValueData(item.Fleet, "Fleet"),
        Rank: parseKeyValueData(item.Rank, "Rank"),
      }));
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

/* ----------------------------- Slice ----------------------------- */

const getBottomBasesSlice = createSlice({
  name: "bottomBases",
  initialState: {
    data: [],
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    currentRequestId: undefined,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetState: (state) => {
      state.data = [];
      state.status = "idle";
      state.error = null;
      state.currentRequestId = undefined;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBottomBases.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchBottomBases.fulfilled, (state, action) => {
        if (
          state.status === "loading" &&
          state.currentRequestId === action.meta.requestId
        ) {
          state.status = "succeeded";
          state.data = action.payload;
          state.currentRequestId = undefined;
        }
      })
      .addCase(fetchBottomBases.rejected, (state, action) => {
        if (
          state.status === "loading" &&
          state.currentRequestId === action.meta.requestId
        ) {
          state.status = "failed";
          state.error = action.payload;
          state.currentRequestId = undefined;
        }
      });
  },
});

export const { clearError, resetState } = getBottomBasesSlice.actions;
export default getBottomBasesSlice.reducer;
