import { aixApi } from "../../services/api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

/* ─── Step 1: Parse "Duty-10792-51.31 | Base-8594-40.86" ──────────────────── */
const parseDisruptionType = (raw) => {
  if (!raw || raw.trim() === "") return [];
  return raw.split("|").map((chunk) => {
    const parts = chunk.trim().split("-");
    return {
      type: parts[0].trim(),
      count: parseInt(parts[1], 10),
      percentage: parseFloat(parts[2]),
    };
  }).filter((d) => d.type && !isNaN(d.count));
};

/* ─── Step 2: Parse "A320-84.08 | B737-78.03" ─────────────────────────────── */
const parseFleet = (raw) => {
  if (!raw || raw.trim() === "") return [];
  return raw.split("|").map((chunk) => {
    const parts = chunk.trim().split("-");
    // fleetType may contain commas e.g. "32F,737"
    // last part is always the percentage, everything before is the fleet name
    const percentage = parseFloat(parts[parts.length - 1]);
    const fleetType = parts.slice(0, parts.length - 1).join("-").trim();
    return { fleetType, fleetPercentage: percentage };
  }).filter((f) => f.fleetType && !isNaN(f.fleetPercentage));
};

/* ─── Step 3: Parse "Stability 83.77-80.07-3.70 | Disruption 26547-21033--3.70"
     Format: "<MetricName> <current>-<lastYear>-<change>"
     Negative change comes as "--X.XX" (double dash)                         ── */
const parseYearOnYear = (raw) => {
  if (!raw || raw.trim() === "") return [];

  return raw.split("|").map((chunk) => {
    chunk = chunk.trim();
    if (!chunk) return null;

    // Split on first space to get metric name vs numbers
    const spaceIdx = chunk.indexOf(" ");
    if (spaceIdx === -1) return null;

    const metric = chunk.slice(0, spaceIdx).trim();        // e.g. "Stability"
    const numbersPart = chunk.slice(spaceIdx + 1).trim();  // e.g. "83.77-80.07-3.70"

    // Handle negative change: "--3.70" means change = -3.70
    // Strategy: replace "--" with a unique separator, then split on "-"
    const normalized = numbersPart.replace(/--/g, "-NEG");
    const parts = normalized.split("-");

    // parts[0] = current, parts[1] = lastYear, parts[2] = change (may start with "NEG")
    const current = parseFloat(parts[0]);
    const lastYear = parseFloat(parts[1]);
    const changeRaw = parts[2] ?? "0";
    const change = changeRaw.startsWith("NEG")
      ? -parseFloat(changeRaw.replace("NEG", ""))
      : parseFloat(changeRaw);

    if (isNaN(current) || isNaN(lastYear)) return null;

    return { metric, current, lastYear, change: isNaN(change) ? 0 : change };
  }).filter(Boolean);
};

/* ─── Async Thunk ──────────────────────────────────────────────────────────── */
export const fetchStabilityTrend = createAsyncThunk(
  "stabilityTrend/fetchStabilityTrend",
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
      };

      // Only add non-empty parameters to the query string
      Object.entries(filterMap).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });

      // Make API call with dynamic query parameters and abort signal
      const response = await aixApi.get(`/stabilityTrend?${params.toString()}`, {
        signal, // Pass the abort signal to axios
      });
      const rawData = response.data.StabilityTrend || [];

      const parsedData = rawData.map((item) => ({
        AvgCrewChanges: item.AvgCrewChanges,
        CabinCrew: item.CabinCrew,
        CockpitCrew: item.CockpitCrew,
        DisruptedCount: item.DisruptedCount,
        MonthYear: item.MonthYear,
        RosterStabilityPercentage: item.RosterStabilityPercentage,
        TotalActivities: item.TotalActivities,
        Week1Percentage: item.Week1Percentage,
        Week2Percentage: item.Week2Percentage,
        Week3Percentage: item.Week3Percentage,
        Week4Percentage: item.Week4Percentage,
        DisruptionType: parseDisruptionType(item.DisruptionType),
        Fleet: parseFleet(item.Fleet),
        YearOnYearComparison: parseYearOnYear(item.YearOnYearComparison),
      }));

      return parsedData;
    } catch (error) {
      if (error.name === "AbortError" || error.code === "ERR_CANCELED") {
        return rejectWithValue({ aborted: true });
      }
      if (error.code === "ERR_NETWORK" || error.message?.includes("502")) {
        return rejectWithValue({ status: 502 });
      }
      if (error.response?.status >= 500) {
        return rejectWithValue({ status: error.response.status });
      }
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

/* ─── Slice ────────────────────────────────────────────────────────────────── */
const getStabilityTrendSlice = createSlice({
  name: "stabilityTrend",
  initialState: {
    data: [],
    status: "idle",
    error: null,
    currentRequestId: undefined,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStabilityTrend.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })
      .addCase(fetchStabilityTrend.fulfilled, (state, action) => {
        if (
          state.status === "loading" &&
          state.currentRequestId === action.meta.requestId
        ) {
          state.status = "succeeded";
          state.data = action.payload;
          state.currentRequestId = undefined;
        }
      })
      .addCase(fetchStabilityTrend.rejected, (state, action) => {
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

export default getStabilityTrendSlice.reducer;