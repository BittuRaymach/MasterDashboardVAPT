import { Container, Grid, Box, Typography } from "@mui/material";
import Navbar from "../components/Navbar";
import TotalFlightChart from "../components/CrewUtilization/TotalFlightChart";
import CrewFlightDutiesChart from "../components/CrewUtilization/CrewFlightDutiesChart";
import CrewNAChart from "../components/CrewUtilization/CrewNAChart";
import CrewStandbyChart from "../components/CrewUtilization/CrewStandbyChart";
import CrewDHChart from "../components/CrewUtilization/CrewDHChart";
import TrainingCrewChart from "../components/CrewUtilization/TrainingCrewChart";
import CrewNotUsedChart from "../components/CrewUtilization/CrewNotUsedChart";
// import ProductivityChart from "../components/CrewUtilization/ProductivityChart";
import { useDispatch } from "react-redux";
import { useEffect, useState, useCallback, useRef } from "react";
import CrewOnLeaveChart from "../components/CrewUtilization/CrewOnLeaveChart";
import { fetchCrewUtilization } from "../app/features/CrewUtilization/crewUtilizationSlice";
import CrewUtilizationFilter from "../components/CrewUtilization/CrewUtilizationFilter";
import CrewOnRest from "../components/CrewUtilization/CrewOnRest";
import CrewOnGround from "../components/CrewUtilization/CrewOnGround";
import CrewOnOff from "../components/CrewUtilization/CrewOnOff";
import CrewInOffice from "../components/CrewUtilization/CrewInOffice";
import { useAuth } from "../Context/AuthUtils";
// import CrewOnLayover from "../components/CrewUtilization/CrewOnLayover";

const getTodayDate = () => {
  const todayDate = new Date();
  return `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, "0")}-${String(todayDate.getDate()).padStart(2, "0")}`;
};

const CrewUtilization = () => {
  const dispatch = useDispatch();
  const [crewUtilizationData, setCrewUtilizationData] = useState(null);
  const [filteredCrewUtilizationData, setFilteredCrewUtilizationData] =
    useState(null);
  const [countOfFlightsData, setCountOfFlightsData] = useState(null);
  // const [avgStatsData, setAvgStatsData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ref holds the latest date range so the polling interval always uses fresh values
  const dateRangeRef = useRef({
    fromDate: getTodayDate(),
    toDate: getTodayDate(),
  });

  const { loadDate } = useAuth();

  const CrewUtilizationLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "CrewUtilizationDashboard")
        ?.lastupdated
    : undefined;

  // ✅ fetchData accepts dates directly — no stale closure issue
  const fetchData = useCallback(
    (fromDate = "", toDate = "") => {
      setLoading(true);

      const startDate = fromDate || null;
      const endDate = toDate || null;

      Promise.all([
        dispatch(
          fetchCrewUtilization({
            statType: "CrewUtilization",
            startDate,
            endDate,
          }),
        ).unwrap(),
        dispatch(
          fetchCrewUtilization({
            statType: "CountOfFlights",
          }),
        ).unwrap(),
        dispatch(fetchCrewUtilization({ statType: "AvgStats" })).unwrap(),
        dispatch(
          fetchCrewUtilization({
            statType: "CrewCountsByCategory",
          }),
        ).unwrap(),
      ])
        // .then(([crewUtilization, countOfFlights, avgStats]) => {
        .then(([crewUtilization, countOfFlights]) => {
          setCrewUtilizationData(crewUtilization);
          setFilteredCrewUtilizationData(crewUtilization);
          setCountOfFlightsData(countOfFlights);
          // setAvgStatsData(avgStats);
        })
        .catch((error) => {
          console.error("Error fetching data:", error);
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [dispatch],
  );

  // Initial fetch on mount + polling every 30 min using the ref for latest dates
  useEffect(() => {
    fetchData(dateRangeRef.current.fromDate, dateRangeRef.current.toDate);

    const intervalId = setInterval(() => {
      fetchData(dateRangeRef.current.fromDate, dateRangeRef.current.toDate);
    }, 1800000);

    return () => clearInterval(intervalId);
  }, [fetchData]);

  // ✅ Called by filter only when BOTH dates are selected or BOTH are cleared
  const handleDateRangeReady = useCallback(
    ({ fromDate, toDate }) => {
      // Update ref so polling always uses the latest dates
      dateRangeRef.current = { fromDate, toDate };
      // Call API immediately with the exact values passed in — no state async lag
      fetchData(fromDate, toDate);
    },
    [fetchData],
  );

  // Client-side filter for non-date filters (crewType, rank, etc.)
  const handleFilterChange = useCallback(
    (newFilters) => {
      if (
        !Array.isArray(crewUtilizationData) ||
        crewUtilizationData.length === 0
      ) {
        setFilteredCrewUtilizationData([]);
        return;
      }

      const filtered = crewUtilizationData.filter((item) => {
        if (newFilters.crewId && item?.ID !== newFilters.crewId) return false;
        if (
          newFilters.crewType.length > 0 &&
          !newFilters.crewType.includes(item?.CrewType)
        )
          return false;
        if (
          newFilters.crewStatus.length > 0 &&
          !newFilters.crewStatus.includes(item?.CrewStatus)
        )
          return false;
        if (newFilters.rank.length > 0 && !newFilters.rank.includes(item?.Rank))
          return false;
        if (
          newFilters.fleetType.length > 0 &&
          !newFilters.fleetType.includes(item?.FleetType)
        )
          return false;
        if (newFilters.base.length > 0 && !newFilters.base.includes(item?.Base))
          return false;
        return true;
      });

      setFilteredCrewUtilizationData(filtered);
    },
    [crewUtilizationData],
  );

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: "#f5f5f5",
      }}
    >
      <Navbar
        name={"Crew Utilization Dashboard"}
        loadDate={CrewUtilizationLastUpdate}
      />
      <Box
        sx={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Container
          maxWidth={false}
          sx={{
            py: { xs: 1, md: 2 },
            px: { xs: 1, md: 3 },
            height: "100%",
            display: "flex",
            flexDirection: "column",
            maxWidth: "2000px",
            margin: "0 auto",
          }}
        >
          <Grid size={{ xs: 12 }}>
            <CrewUtilizationFilter
              onFilterChange={handleFilterChange}
              onDateRangeReady={handleDateRangeReady}
              crewUtilizationData={crewUtilizationData}
            />
          </Grid>

          <Box
            sx={{
              display: "flex",
              justifyContent: "end",
              alignItems: "center",
              backgroundColor: "#f5f5f5",
              paddingTop: 0.5,
            }}
          >
            <Typography
              variant="body"
              sx={{
                color: "#f57447",
                marginRight: 2,
                fontFamily: "Montserrat",
                textShadow: "1px 1px 3px rgba(0,0,0,0.2)",
              }}
            >
              Updated At :{" "}
            </Typography>
            <Typography
              variant="body"
              sx={{
                color: "#f57447",
                fontFamily: "Montserrat",
                marginRight: 2,
                textShadow: "1px 1px 3px rgba(0,0,0,0.2)",
              }}
            >
              {CrewUtilizationLastUpdate ?? "N/A"}
            </Typography>
          </Box>

          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              scrollBehavior: "smooth",
              WebkitOverflowScrolling: "touch",
              "&::-webkit-scrollbar": { width: "8px", height: "8px" },
              "&::-webkit-scrollbar-track": {
                background: "#f1f1f1",
                borderRadius: "8px",
              },
              "&::-webkit-scrollbar-thumb": {
                background: "#FA6209",
                borderRadius: "8px",
                "&:hover": { background: "#d65000" },
              },
            }}
          >
            <Grid container spacing={2} sx={{ p: 1, minHeight: "100%" }}>
              {/* Row 1 */}
              <Grid size={{ xs: 12, md: 4 }}>
                <TotalFlightChart
                  countOfFlightsData={countOfFlightsData}
                  loading={loading}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewOnLeaveChart
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewFlightDutiesChart
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>

              {/* Row 2 */}
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewNotUsedChart
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewStandbyChart
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TrainingCrewChart
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>

              {/* Row 3 */}
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewOnRest
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                {/* <CrewOnLayover
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                /> */}
                <CrewOnGround
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewOnOff
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>

              {/* Row 4 */}
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewInOffice
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewNAChart
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <CrewDHChart
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid>

              {/* Row 5 */}
              {/* <Grid size={{ xs: 12, md: 4 }}>
                 <CrewOnGround
                  crewUtilizationData={filteredCrewUtilizationData}
                  loading={loading}
                />
              </Grid> */}
              {/* <Grid size={{ xs: 12, md: 8 }}>
                <ProductivityChart
                  avgStatsData={avgStatsData}
                  loading={loading}
                />
              </Grid> */}
            </Grid>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default CrewUtilization;
