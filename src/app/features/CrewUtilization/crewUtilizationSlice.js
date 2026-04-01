import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { aixApi } from "../../services/api";

export const fetchCrewUtilization = createAsyncThunk(
  "crewUtilization/fetchCrewUtilization",
  async ({ statType, startDate, endDate }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ statType });
      if (startDate) params.append("StartDate", startDate);
      if (endDate) params.append("EndDate", endDate);

      const response = await aixApi.get(
        `/crewUtilization?${params.toString()}`,
      );
      return response.data.UtilizationData;
    } catch (error) {
      if (error.code === "ERR_NETWORK" || error.message.includes("502")) {
        return rejectWithValue({ status: 502 });
      }

      if (error.response?.status >= 500) {
        return rejectWithValue({ status: error.response.status });
      }

      const errorMessage = error.response?.data?.message || error.message;
      return rejectWithValue(errorMessage);
    }
  },
);

const crewUtilizationSlice = createSlice({
  name: "crewUtilization",
  initialState: {
    data: [],
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCrewUtilization.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCrewUtilization.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchCrewUtilization.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default crewUtilizationSlice.reducer;
