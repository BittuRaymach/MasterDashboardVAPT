import {
  AppBar,
  Box,
  CircularProgress,
  Container,
  Grid,
  Typography,
} from "@mui/material";
import Navbar from "../components/Navbar";
import TrainerUtilizationFilters from "../components/TrainerUtilization/TrainerUtilizationFilters";
import { useEffect, useRef, useState, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
// import TrainerUtilizationTable from "../components/TrainerUtilization/TrainerUtilizationTable";
import TrainerUtilizationChart from "../components/TrainerUtilization/TrainerUtilizationChart";
import { useDispatch, useSelector } from "react-redux";
import { fetchTrainerHours } from "../app/features/TrainerUtilization/getTrainerHoursSlice";
import { Bounce, toast } from "react-toastify";
import TrainingHoursTable from "../components/TrainerUtilization/TrainingHoursTable";
import PlannedVsActualProductivity from "../components/TrainerUtilization/PlannedVsActualProductivity";
import { useAuth } from "../Context/AuthUtils";
import TrainingHoursPlannedTable from "../components/TrainerUtilization/TrainingHoursPlannedTable";
import SummaryBox from "../components/TrainerUtilization/SummaryBox";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const TrainerUtilization = () => {
  // useEffect(() => {
  //   const intervalId = setInterval(() => {
  //     window.location.reload();
  //   }, 1800000);
  //   return () => clearInterval(intervalId);
  // }, []);

  const dispatch = useDispatch();
  const { data, status } = useSelector((state) => state.trainerHours);
  const isToastVisible = useRef(false);

  const { loadDate } = useAuth();

  // Extract FD Dashboard last updated date
  const trainerUtilizationLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "TrainerDashboard")
        ?.lastupdated
    : undefined;

  // Fetch data every 30 minutes (1800000 milliseconds)
  useEffect(() => {
    const fetchData = () => {
      dispatch(fetchTrainerHours());
      if (!isToastVisible.current) {
        isToastVisible.current = true;
        toast.success("Data refreshed successfully!", {
          position: "top-center",
          autoClose: 1000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          theme: "colored",
          transition: Bounce,
          onClose: () => {
            isToastVisible.current = false;
          },
        });
      }
    };
    fetchData();
    const intervalId = setInterval(fetchData, 1800000);

    return () => clearInterval(intervalId);
  }, [dispatch]);

  // useEffect(() => {
  //   if (status === "idle") {
  //     dispatch(fetchTrainerHours());
  //   }
  // }, [dispatch, status]);

  const [filters, setFilters] = useState({
    crewId: "",
    trainer: [],
    base: [],
    fleet: [],
    date: [],
  });

  const [crewID, setCrewID] = useState({ crewId: "" });
  const [statsToggle, setStatsToggle] = useState("Actual");

  const formatDateToMonthYear = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
  };

  // Helper function to format date as "Month Year"
  // const formatDateToMonthYear = (monthString) => {
  //   if (!monthString) return "";
  //   const [year, month] = monthString.split("-").map(Number); // Ensure it's parsed as numbers
  //   const date = new Date(year, month - 1, 1); // Adjust for zero-based month
  //   return date.toLocaleDateString("en-US", { year: "numeric", month: "long" }); // Output: "December 2024"
  // };

  const handleToggleChange = (_, value) => {
    if (value) setStatsToggle(value);
  };

  // Memoize Filter Options
  const { trainerOptions, baseOptions, fleetOptions, dateOptions } =
    useMemo(() => {
      if (!data)
        return {
          trainerOptions: [],
          baseOptions: [],
          fleetOptions: [],
          dateOptions: [],
        };

      const filteredForOptions =
        statsToggle === "Actual"
          ? data.filter((item) => item.DataType === "A")
          : statsToggle === "Planned"
            ? data.filter((item) => item.DataType === "P")
            : data;

      const trainers = new Set();
      const bases = new Set();
      const fleets = new Set();
      const dates = new Set();

      filteredForOptions.forEach((item) => {
        if (item.TrainerType) trainers.add(item.TrainerType);
        if (item.Base) bases.add(item.Base);
        if (item.FleetType) fleets.add(item.FleetType);
        if (item.Month) dates.add(formatDateToMonthYear(item.Month));
      });

      const tOptions = [...trainers]
        .sort()
        .map((item) => ({ label: item, value: item }));
      const bOptions = [...bases]
        .sort()
        .map((item) => ({ label: item, value: item }));
      const fOptions = [...fleets]
        .sort()
        .map((item) => ({ label: item, value: item }));
      const dOptions = [...dates]
        .sort((a, b) => new Date(b) - new Date(a))
        .map((item) => ({ label: item, value: item }));

      return {
        trainerOptions: tOptions,
        baseOptions: bOptions,
        fleetOptions: fOptions,
        dateOptions: dOptions,
      };
    }, [data, statsToggle]);

  // Handle Default Date Selection
  useEffect(() => {
    if (dateOptions.length > 0 && filters.date.length === 0) {
      const currentMonthYear = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
      });
      if (dateOptions.some((d) => d.value === currentMonthYear)) {
        setFilters((prev) => ({ ...prev, date: [currentMonthYear] }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateOptions]); // Only run when dateOptions changes, not when filters.date changes

  // Memoize Filtered Data
  const filteredData = useMemo(() => {
    if (!data) return [];

    return data.filter((item) => {
      const itemDate = item.Month ? formatDateToMonthYear(item.Month) : "";
      return (
        (!filters.crewId.length ||
          item.ID?.toString().includes(filters.crewId)) &&
        (!filters.trainer.length ||
          filters.trainer.includes(item.TrainerType)) &&
        (!filters.base.length || filters.base.includes(item.Base)) &&
        (!filters.fleet.length || filters.fleet.includes(item.FleetType)) &&
        (!filters.date.length || (itemDate && filters.date.includes(itemDate)))
      );
    });
  }, [data, filters]);

  const filteredDataWithoutMonth = useMemo(() => {
    if (!data) return [];
    return data.filter((item) => {
      return (
        (!filters.crewId.length ||
          item.ID?.toString().includes(filters.crewId)) &&
        (!filters.trainer.length ||
          filters.trainer.includes(item.TrainerType)) &&
        (!filters.base.length || filters.base.includes(item.Base)) &&
        (!filters.fleet.length || filters.fleet.includes(item.FleetType))
      );
    });
  }, [data, filters.crewId, filters.trainer, filters.base, filters.fleet]);

  // Memoize Summary Counts
  const summaryCounts = useMemo(() => {
    const datas = filteredData;
    const data =
      statsToggle === "Actual"
        ? datas.filter((item) => item.DataType === "A")
        : datas.filter((item) => item.DataType === "P");

    const triCount = data.filter((item) => item.TrainerType === "TRI").length;
    const deCount = data.filter((item) => item.TrainerType === "DE").length;
    const ltcCount = data.filter((item) => item.TrainerType === "LTC").length;

    // Correct totalZeroCount calculation
    const totalZeroCount = data.filter((item) => item.TotalTrg === "0").length;

    // Calculate total and average for simCount
    const simValues = data
      .filter((item) => item.SIMHours > 0)
      .map((item) => parseFloat(item.SIMHours));
    const simCount = simValues.length;
    const avgSimCount =
      simValues.length > 0
        ? (
            simValues.reduce((sum, val) => sum + val, 0) / simValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for fltCount
    const fltValues = data
      .filter((item) => item.FLTHours > 0)
      .map((item) => parseFloat(item.FLTHours));
    const fltCount = fltValues.length;
    const avgFltCount =
      fltValues.length > 0
        ? (
            fltValues.reduce((sum, val) => sum + val, 0) / fltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for simFltCount
    const simFltValues = data
      .filter((item) => item.TotalTrg > 0)
      .map((item) => parseFloat(item.TotalTrg));
    const simFltCount = simFltValues.length;
    const avgSimFltCount =
      simFltValues.length > 0
        ? (
            simFltValues.reduce((sum, val) => sum + val, 0) /
            simFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for Non_Training_FLT_Hours
    const nonTrainingFltValues = data
      .filter((item) => item.TotalNonTrg > 0)
      .map((item) => parseFloat(item.TotalNonTrg));
    const nonTrainingFltCount = nonTrainingFltValues.length;
    const avgNonTrainingFltCount =
      nonTrainingFltValues.length > 0
        ? (
            nonTrainingFltValues.reduce((sum, val) => sum + val, 0) /
            nonTrainingFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for Non_Training_FLT_Hours
    const crtclHoursValues = data
      .filter((item) => item.CrtclHours > 0)
      .map((item) => parseFloat(item.CrtclHours));
    const crtclHoursCount = crtclHoursValues.length;
    const avgCrtclHoursCount =
      crtclHoursValues.length > 0
        ? (
            crtclHoursValues.reduce((sum, val) => sum + val, 0) /
            crtclHoursValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for Non_Training_FLT_Hours
    const nonCrtclHoursValues = data
      .filter((item) => item.NonCrtclHours > 0)
      .map((item) => parseFloat(item.NonCrtclHours));
    const nonCrtclHoursCount = nonCrtclHoursValues.length;
    const avgNonCrtclHoursCount =
      nonCrtclHoursValues.length > 0
        ? (
            nonCrtclHoursValues.reduce((sum, val) => sum + val, 0) /
            nonCrtclHoursValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for DH
    const dhValues = data
      .filter((item) => item.DH > 0)
      .map((item) => parseFloat(item.DH));
    const dhCount = dhValues.length;
    const avgDHCount =
      dhValues.length > 0
        ? (
            dhValues.reduce((sum, val) => sum + val, 0) / dhValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for DH
    const totalValues = data
      .filter((item) => item.TotalHours > 0)
      .map((item) => parseFloat(item.TotalHours));
    const totalCount = totalValues.length;
    const avgTotalCount =
      totalValues.length > 0
        ? (
            totalValues.reduce((sum, val) => sum + val, 0) / totalValues.length
          ).toFixed(2)
        : 0;

    return {
      total: triCount + deCount + ltcCount || 0,
      zeroTotal: totalZeroCount,
      sim: simCount,
      avgSim: avgSimCount,
      flt: fltCount,
      avgFlt: avgFltCount,
      simFlt: simFltCount,
      avgSimFlt: avgSimFltCount,
      crtclHoursCount: crtclHoursCount,
      avgCrtclHoursCount: avgCrtclHoursCount,
      nonCrtclHoursCount: nonCrtclHoursCount,
      avgNonCrtclHoursCount: avgNonCrtclHoursCount,
      nonTrainingFltCount: nonTrainingFltCount,
      avgNonTrainingFltCount: avgNonTrainingFltCount,
      dh: dhCount,
      avgDH: avgDHCount,
      avgTotal: avgTotalCount,
      totalCount: totalCount,
    };
  }, [filteredData, statsToggle]);

  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
  };

  // Handle Crew ID input changes
  const handleCrewIdChange = (event) => {
    const { value } = event.target;
    setCrewID({ crewId: value });
  };

  const handleSearchClick = () => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      ...crewID,
    }));
  };

  const [isResetting, setIsResetting] = useState(false);

  const handleResetFilters = () => {
    setIsResetting(true);
    setCrewID({ crewId: "" });

    // Determine default date locally to set it immediately
    const currentMonthYear = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });

    // Check if the current month exists in options (though optimize by assuming it might, or checking safely if options available)
    const hasCurrentMonth = dateOptions.some(
      (d) => d.value === currentMonthYear,
    );
    const defaultDate = hasCurrentMonth ? [currentMonthYear] : [];

    setFilters({
      crewId: "",
      base: [],
      fleet: [],
      trainer: [],
      date: defaultDate, // Set default date immediately
    });
    setStatsToggle("Actual");

    // Simulate a short delay to show the loader, improving perceived responsiveness
    setTimeout(() => {
      setIsResetting(false);
    }, 500);
  };

  const actualFilteredData = filteredData.filter(
    (item) => item.DataType === "A",
  );
  const planningFilteredData = filteredData.filter(
    (item) => item.DataType === "P",
  );

  return (
    <>
      {/* NavBar section */}
      <Navbar
        name={"Trainer Utilization"}
        loadDate={trainerUtilizationLastUpdate}
      />
      {/* End NavBar section */}
      <Container
        maxWidth="xxl"
        sx={{
          padding: 2,
          backgroundColor: "#f5f5f5",
          minHeight: "90%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Filters */}
        <AppBar
          position="sticky"
          sx={{
            position: "sticky",
            top: 0,
            zIndex: 1,
            padding: 0,
            transition: "transform 0.3s ease",
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            backdropFilter: "blur(10px)",
            borderTopLeftRadius: "25px",
            borderTopRightRadius: "25px",
          }}
        >
          <TrainerUtilizationFilters
            data={data}
            crewId={filters.crewId}
            selectedBase={filters.base}
            selectedFleet={filters.fleet}
            selectedTrainer={filters.trainer}
            selectedDate={filters.date}
            trainerOptions={trainerOptions}
            baseOptions={baseOptions}
            fleetOptions={fleetOptions}
            dateOptions={dateOptions}
            onTrainerChange={(value) => handleFilterChange("trainer", value)}
            onBaseChange={(value) => handleFilterChange("base", value)}
            onFleetChange={(value) => handleFilterChange("fleet", value)}
            onDateChange={(value) => {
              handleFilterChange("date", value);
            }}
            onCrewIdChange={handleCrewIdChange}
            onSearchClick={handleSearchClick}
            onResetFilters={handleResetFilters}
            statsToggle={statsToggle}
            handleToggleChange={handleToggleChange}
            isResetting={isResetting}
          />
          {/* Timestamp */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "end",
              alignItems: "center",
              marginBottom: 1,
              marginTop: 1,
            }}
          >
            <Typography
              variant="body"
              sx={{
                color: "#c71b27ff",
                marginRight: 2,
                fontFamily: "Montserrat",
                textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
              }}
            >
              Updated At :{" "}
            </Typography>
            <Typography
              variant="body"
              sx={{
                color: "#c71b27ff",
                fontFamily: "Montserrat",
                marginRight: 2,
                textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
              }}
            >
              {trainerUtilizationLastUpdate
                ? trainerUtilizationLastUpdate
                : "N/A"}
            </Typography>
          </Box>
        </AppBar>

        {statsToggle === "Actual" ? (
          <>
            {/* Summary Boxes */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "flex-start",
                alignItems: "center",
                gap: 2,
                maxWidth: "100%",
                overflowX: "auto",
                padding: 1,
                marginTop: 1,
                // Hide scrollbar but keep scrolling functionality
                scrollbarWidth: "thin",
                "&::-webkit-scrollbar": {
                  height: "8px",
                },
                "&::-webkit-scrollbar-thumb": {
                  backgroundColor: "rgba(0, 0, 0, 0.2)",
                  borderRadius: "4px",
                },
                "&::-webkit-scrollbar-track": {
                  background: "transparent",
                },
              }}
            >
              <SummaryBox
                title="Trainers HC"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.total || 0
                  )
                }
              />
              <SummaryBox
                title="Zero Trg Hrs HC"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.zeroTotal || 0
                  )
                }
              />
              <SummaryBox
                title="SIM"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgSim || 0
                  )
                }
              />
              <SummaryBox
                title="FLT"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgFlt || 0
                  )
                }
              />
              <SummaryBox
                title="TRG Total"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgSimFlt || 0
                  )
                }
              />
              <SummaryBox
                title="Critical"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgCrtclHoursCount || 0
                  )
                }
              />
              <SummaryBox
                title="Non Critical"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgNonCrtclHoursCount || 0
                  )
                }
              />
              <SummaryBox
                title="Non Trg FLT"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgNonTrainingFltCount || 0
                  )
                }
              />
              <SummaryBox
                title="Total"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgTotal || 0
                  )
                }
              />
              <SummaryBox
                title="DH"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgDH || 0
                  )
                }
              />
            </Box>

            {/* Data Cards */}
            <Grid spacing={1} sx={{ marginTop: 1, alignItems: "center" }}>
              {/* Bar Chart */}
              <Grid size={{ xs: 12, md: 3 }}>
                <TrainerUtilizationChart
                  filteredData={actualFilteredData}
                  status={status}
                />
              </Grid>

              {/* Data Table */}
              <Grid size={{ xs: 12, md: 9 }}>
                <TrainingHoursTable
                  filteredData={actualFilteredData}
                  status={status}
                />
              </Grid>
            </Grid>
          </>
        ) : (
          <>
            {/* Summary Boxes */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "flex-start",
                alignItems: "center",
                gap: 2,
                maxWidth: "100%",
                overflowX: "auto",
                padding: 1,
                marginTop: 1,
                // Hide scrollbar but keep scrolling functionality
                scrollbarWidth: "thin",
                "&::-webkit-scrollbar": {
                  height: "8px",
                },
                "&::-webkit-scrollbar-thumb": {
                  backgroundColor: "rgba(0, 0, 0, 0.2)",
                  borderRadius: "4px",
                },
                "&::-webkit-scrollbar-track": {
                  background: "transparent",
                },
              }}
            >
              <SummaryBox
                title="Trainers HC"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.total || 0
                  )
                }
              />
              <SummaryBox
                title="Zero Trg Hrs HC"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.zeroTotal || 0
                  )
                }
              />
              <SummaryBox
                title="SIM"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgSim || 0
                  )
                }
              />
              <SummaryBox
                title="FLT"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgFlt || 0
                  )
                }
              />
              <SummaryBox
                title="TRG Total"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgSimFlt || 0
                  )
                }
              />
              <SummaryBox
                title="Critical"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgCrtclHoursCount || 0
                  )
                }
              />
              <SummaryBox
                title="Non Critical"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgNonCrtclHoursCount || 0
                  )
                }
              />
              <SummaryBox
                title="Non Trg FLT"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgNonTrainingFltCount || 0
                  )
                }
              />
              <SummaryBox
                title="Avg Total"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgTotal || 0
                  )
                }
              />
              <SummaryBox
                title="Avg DH"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#c71b27ff" }} />
                  ) : (
                    summaryCounts.avgDH || 0
                  )
                }
              />
            </Box>

            {/* PlannedVsActual */}
            <PlannedVsActualProductivity
              actualFilteredData={actualFilteredData}
              planningFilteredData={planningFilteredData}
              filteredDataWithoutMonth={filteredDataWithoutMonth}
            />
            <TrainingHoursPlannedTable
              filteredData={planningFilteredData}
              status={status}
            />
          </>
        )}
      </Container>
    </>
  );
};

export default TrainerUtilization;
