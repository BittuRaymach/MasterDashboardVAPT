import { useState, useEffect, useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  Autocomplete,
  TextField,
  Container,
  Grid,
  Fade,
  Grow,
  Slide,
  keyframes,
  Button,
  CssBaseline,
} from "@mui/material";
import {
  Filter as FilterIcon,
  BarChart3,
  TrendingUp,
  RotateCcw,
} from "lucide-react";
import Navbar from "../components/Navbar";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  Filler,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import annotationPlugin from "chartjs-plugin-annotation";
// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  Filler,
  annotationPlugin
);
// Animated gradient keyframes
const pulseAnimation = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(255, 107, 107, 0.4); }
  70% { box-shadow: 0 0 0 20px rgba(255, 107, 107, 0); }
  100% { box-shadow: 0 0 0 0 rgba(255, 107, 107, 0); }
`;
const pulseAnimations = keyframes`
    0% { box-shadow: 0 0 0 0 rgba(83, 82, 237, 0.4); }
    70% { box-shadow: 0 0 0 20px rgba(83, 82, 237, 0); }
    100% { box-shadow: 0 0 0 0 rgba(83, 82, 237, 0); }
`;

// Sample data with more vibrant visualization
const rosterDisruptionData = [
  {
    month: "Jan 25",
    dutyDisruption: 20,
    naDisruption: 15,
    sickDisruption: 13,
  },
  {
    month: "Feb 25",
    dutyDisruption: 20,
    naDisruption: 8,
    sickDisruption: 14,
  },
  {
    month: "Mar 25",
    dutyDisruption: 25,
    naDisruption: 12,
    sickDisruption: 6,
  },
  {
    month: "Apr 25",
    dutyDisruption: 25,
    naDisruption: 7,
    sickDisruption: 13,
  },
  {
    month: "May 25",
    dutyDisruption: 15,
    naDisruption: 9,
    sickDisruption: 14,
  },
  {
    month: "Jun 25",
    dutyDisruption: 18,
    naDisruption: 8,
    sickDisruption: 5,
  },
];
// Monthly layover data (aggregated from daily data)
const monthlyLayoverData = [
  {
    month: "Jan 25",
    plannedInternational: 4000,
    actualInternational: 4200,
    plannedDomestic: 3000,
    actualDomestic: 2900,
  },
  {
    month: "Feb 25",
    plannedInternational: 4500,
    actualInternational: 4400,
    plannedDomestic: 3200,
    actualDomestic: 3100,
  },
  {
    month: "Mar 25",
    plannedInternational: 3800,
    actualInternational: 4000,
    plannedDomestic: 2800,
    actualDomestic: 3000,
  },
  {
    month: "Apr 25",
    plannedInternational: 4200,
    actualInternational: 4100,
    plannedDomestic: 3100,
    actualDomestic: 3200,
  },
  {
    month: "May 25",
    plannedInternational: 4600,
    actualInternational: 4700,
    plannedDomestic: 3400,
    actualDomestic: 3300,
  },
  {
    month: "Jun 25",
    plannedInternational: 3900,
    actualInternational: 3950,
    plannedDomestic: 2900,
    actualDomestic: 2850,
  },
];
// Variance data for the new chart
const varianceData = [
  {
    month: "Jan 25",
    domesticVariance: -3.3,
    internationalVariance: 5.0,
  },
  {
    month: "Feb 25",
    domesticVariance: -3.1,
    internationalVariance: -2.2,
  },
  {
    month: "Mar 25",
    domesticVariance: 7.1,
    internationalVariance: 5.3,
  },
  {
    month: "Apr 25",
    domesticVariance: 3.2,
    internationalVariance: -2.4,
  },
  {
    month: "May 25",
    domesticVariance: -2.9,
    internationalVariance: 2.2,
  },
  {
    month: "Jun 25",
    domesticVariance: -1.7,
    internationalVariance: 1.3,
  },
];
// Filter options
const filterOptions = {
  ID: ["ID001", "ID002", "ID003", "ID004", "ID005"],
  Base: ["LAX", "JFK", "ORD", "DFW", "ATL", "SFO"],
  Rank: ["Captain", "First Officer", "Senior Captain", "Check Airman"],
  CrewStatus: ["Active", "Reserve", "Training", "Sick Leave", "Vacation"],
  CrewType: ["Pilot", "Flight Attendant", "Engineer", "Dispatcher"],
  Fleet: ["A320", "A321", "B737", "B777", "B787", "A350"],
};
const RosterAnalysis = () => {
  const [filters, setFilters] = useState({
    ID: "",
    Base: "",
    Rank: "",
    CrewStatus: "",
    CrewType: "",
    Fleet: "",
  });
  const [animationTrigger, setAnimationTrigger] = useState(false);
  const [slideIn, setSlideIn] = useState(false);
  const containerRef = useRef(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimationTrigger(true);
      setSlideIn(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);
  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value || "",
    }));
  };
  const handleResetFilters = () => {
    setFilters({
      ID: "",
      Base: "",
      Rank: "",
      CrewStatus: "",
      CrewType: "",
      Fleet: "",
    });
  };
  // Chart colors - using the three specified colors for disruption chart
  const chartColors = {
    dutyDisruption: "#EE2439", // Vibrant red
    naDisruption: "#911A79", // Vibrant green
    sickDisruption: "#40C1C0", // Vibrant purple
    target: "#ff0000", // Pure red for target line
    plannedInternational: "#009EEC", // Dodger blue
    actualInternational: "#EE2439", // Tomato
    plannedDomestic: "#40C1C0", // Mint green
    actualDomestic: "#D12442", // Pink
    domesticVariance: "#911A79", // Orange
    internationalVariance: "#026645", // Medium purple
  };
  // Calculate max value for percentage conversion
  const maxValue = Math.max(
    ...rosterDisruptionData.map((item) =>
      Math.max(item.dutyDisruption, item.naDisruption, item.sickDisruption)
    )
  );
  // Convert data to percentages
  const disruptionDataPercentage = rosterDisruptionData.map((item) => ({
    month: item.month,
    dutyDisruption: (item.dutyDisruption / maxValue) * 100,
    naDisruption: (item.naDisruption / maxValue) * 100,
    sickDisruption: (item.sickDisruption / maxValue) * 100,
    target: 25, // Target is 25%
  }));
  // Prepare data for disruption chart
  const disruptionChartData = {
    labels: disruptionDataPercentage.map((item) => item.month),
    datasets: [
      {
        label: "Duty Disruption",
        data: disruptionDataPercentage.map((item) => item.dutyDisruption),
        backgroundColor: chartColors.dutyDisruption,
        borderRadius: 6,
        barPercentage: 0.6,
      },
      {
        label: "NA Disruption",
        data: disruptionDataPercentage.map((item) => item.naDisruption),
        backgroundColor: chartColors.naDisruption,
        borderRadius: 6,
        barPercentage: 0.6,
      },
      {
        label: "Sick Disruption",
        data: disruptionDataPercentage.map((item) => item.sickDisruption),
        backgroundColor: chartColors.sickDisruption,
        borderRadius: 6,
        barPercentage: 0.6,
      },
    ],
  };

  // Prepare combined data for layover and variance chart
  const combinedChartData = {
    labels: monthlyLayoverData.map((item) => item.month),
    datasets: [
      // Line datasets for planned vs actual
      {
        type: "line",
        label: "Planned International",
        data: monthlyLayoverData.map((item) => item.plannedInternational),
        borderColor: chartColors.plannedInternational,
        backgroundColor: "rgba(30, 144, 255, 0.1)",
        borderWidth: 3,
        tension: 0.4,
        fill: false,
        pointBackgroundColor: "#fff",
        pointBorderColor: chartColors.plannedInternational,
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        yAxisID: "y",
      },
      {
        type: "line",
        label: "Actual International",
        data: monthlyLayoverData.map((item) => item.actualInternational),
        borderColor: chartColors.actualInternational,
        backgroundColor: "rgba(255, 99, 72, 0.1)",
        borderWidth: 3,
        tension: 0.4,
        fill: false,
        pointBackgroundColor: "#fff",
        pointBorderColor: chartColors.actualInternational,
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        yAxisID: "y",
      },
      {
        type: "line",
        label: "Planned Domestic",
        data: monthlyLayoverData.map((item) => item.plannedDomestic),
        borderColor: chartColors.plannedDomestic,
        backgroundColor: "rgba(123, 237, 159, 0.1)",
        borderWidth: 3,
        tension: 0.4,
        fill: false,
        borderDash: [5, 5],
        pointBackgroundColor: "#fff",
        pointBorderColor: chartColors.plannedDomestic,
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        yAxisID: "y",
      },
      {
        type: "line",
        label: "Actual Domestic",
        data: monthlyLayoverData.map((item) => item.actualDomestic),
        borderColor: chartColors.actualDomestic,
        backgroundColor: "rgba(255, 159, 243, 0.1)",
        borderWidth: 3,
        tension: 0.4,
        fill: false,
        borderDash: [5, 5],
        pointBackgroundColor: "#fff",
        pointBorderColor: chartColors.actualDomestic,
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        yAxisID: "y",
      },
      // Bar datasets for variance
      {
        type: "bar",
        label: "Domestic Variance",
        data: varianceData.map((item) => item.domesticVariance),
        backgroundColor: chartColors.domesticVariance,
        borderRadius: 6,
        barPercentage: 0.4,
        categoryPercentage: 0.6,
        yAxisID: "y1",
      },
      {
        type: "bar",
        label: "International Variance",
        data: varianceData.map((item) => item.internationalVariance),
        backgroundColor: chartColors.internationalVariance,
        borderRadius: 6,
        barPercentage: 0.4,
        categoryPercentage: 0.6,
        yAxisID: "y1",
      },
    ],
  };
  // Options for disruption chart
  const disruptionChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          boxWidth: 12,
          padding: 15,
          font: {
            size: 12,
            weight: "500",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#2d3748",
        bodyColor: "#4a5568",
        borderColor: "rgba(0, 0, 0, 0.1)",
        borderWidth: 1,
        padding: 12,
        boxPadding: 8,
        usePointStyle: true,
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
          },
        },
      },
      annotation: {
        annotations: {
          targetLine: {
            type: "line",
            yMin: 25,
            yMax: 25,
            borderColor: chartColors.target,
            borderWidth: 2,
            borderDash: [5, 5],
            label: {
              content: "Target: 25%",
              enabled: true,
              position: "end",
              backgroundColor: chartColors.target,
              color: "#fff",
              font: {
                weight: "bold",
                size: 12,
              },
              padding: 6,
            },
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#718096",
          font: {
            size: 12,
          },
        },
      },
      y: {
        min: 0,
        max: 100,
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          color: "#718096",
          font: {
            size: 12,
          },
          callback: function (value) {
            return value + "%";
          },
        },
      },
    },
  };
  // Options for combined chart
  const combinedChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: {
        position: "top",
        labels: {
          boxWidth: 12,
          padding: 15,
          font: {
            size: 12,
            weight: "500",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        titleColor: "#2d3748",
        bodyColor: "#4a5568",
        borderColor: "rgba(0, 0, 0, 0.1)",
        borderWidth: 1,
        padding: 12,
        boxPadding: 8,
        usePointStyle: true,
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }
            if (context.parsed.y !== null) {
              if (context.dataset.yAxisID === "y1") {
                // Variance data (bars)
                label +=
                  (context.parsed.y > 0 ? "+" : "") +
                  context.parsed.y.toFixed(1) +
                  "%";
              } else {
                // Layover data (lines)
                // Get the variance for this month and type
                const dataIndex = context.dataIndex;
                const isDomestic = context.dataset.label.includes("Domestic");
                const variance = isDomestic
                  ? varianceData[dataIndex].domesticVariance
                  : varianceData[dataIndex].internationalVariance;

                // Show absolute value and variance percentage
                label +=
                  context.parsed.y.toLocaleString() +
                  " (" +
                  (variance > 0 ? "+" : "") +
                  variance.toFixed(1) +
                  "%)";
              }
            }
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#718096",
          font: {
            size: 12,
          },
        },
      },
      y: {
        type: "linear",
        display: true,
        position: "left",
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          color: "#718096",
          font: {
            size: 12,
          },
        },
        title: {
          display: true,
          text: "Layover Values",
          color: "#718096",
          font: {
            size: 12,
            weight: "bold",
          },
        },
      },
      y1: {
        type: "linear",
        display: true,
        position: "right",
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: "#718096",
          font: {
            size: 12,
          },
          callback: function (value) {
            return value + "%";
          },
        },
        title: {
          display: true,
          text: "Variance %",
          color: "#718096",
          font: {
            size: 12,
            weight: "bold",
          },
        },
      },
    },
  };
  return (
    <>
      <CssBaseline />
      <Box
        ref={containerRef}
        sx={{
          flexGrow: 1,
          minHeight: "100vh",
          background: "linear-gradient(to right, #00b4db, #0083b0)",
          position: "relative",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 50%)",
            pointerEvents: "none",
          },
        }}
      >
        {/* Animated Header */}
        <Slide in={slideIn} direction="down" timeout={1200}>
          <div>
            <Navbar name="Roster Analysis" />
          </div>
        </Slide>
        <Container maxWidth="xxl" sx={{ mt: 3, mb: 6 }}>
          {/* Enhanced Filters Section */}
          <Fade in={animationTrigger} timeout={1500}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                mb: 4,
                background: "linear-gradient(to right, #d3cce0, #e9e4f0)",

                backdropFilter: "blur(20px)",
                border: "1px solid rgba(226, 232, 240, 0.8)",
                borderRadius: "20px",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 10px 30px rgba(0, 0, 0, 0.05)",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background:
                    "linear-gradient(135deg, rgba(99, 102, 241, 0.03) 0%, rgba(139, 92, 246, 0.03) 50%, rgba(236, 72, 153, 0.03) 100%)",
                  pointerEvents: "none",
                },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    background:
                      "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                    mr: 3,
                    animation: `${pulseAnimations} 4s infinite`,
                    boxShadow: "0 8px 25px -8px rgba(99, 102, 241, 0.3)",
                  }}
                >
                  <FilterIcon size={24} color="white" />
                </Box>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 700,
                    color: "#2d3748",
                    letterSpacing: "0.5px",
                  }}
                >
                  Filters
                </Typography>
                <Box sx={{ ml: "auto" }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<RotateCcw size={16} />}
                    onClick={handleResetFilters}
                    sx={{
                      borderRadius: 12,
                      fontWeight: 600,
                      textTransform: "none",
                      px: 3,
                      py: 1.2,
                      borderColor: "#e2e8f0",
                      background:
                        "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                      color: "white",
                      boxShadow: "0 4px 15px rgba(99, 102, 241, 0.3)",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        borderColor: "#cbd5e0",
                        background:
                          "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
                        color: "#fff",
                      },
                    }}
                  >
                    Reset Filters
                  </Button>
                </Box>
              </Box>
              <Grid container spacing={3}>
                {Object.entries(filterOptions).map(
                  ([filterType, options], index) => (
                    <Grid
                      size={{ xs: 12, sm: 6, md: 4, lg: 2 }}
                      key={filterType}
                    >
                      <Grow in={animationTrigger} timeout={1000 + index * 100}>
                        <Box>
                          <Autocomplete
                            options={options}
                            value={filters[filterType] || null}
                            onChange={(_, value) =>
                              handleFilterChange(filterType, value)
                            }
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label={filterType}
                                variant="outlined"
                                size="small"
                                fullWidth
                                sx={{
                                  "& .MuiInputLabel-root": {
                                    fontWeight: 600,
                                    color: "#64748b",
                                    fontSize: "14px",
                                  },
                                  "& .MuiOutlinedInput-root": {
                                    borderRadius: "12px",
                                    backgroundColor: "rgba(255, 255, 255, 0.8)",
                                    "&:hover": {
                                      backgroundColor:
                                        "rgba(255, 255, 255, 0.95)",
                                    },
                                    "&.Mui-focused": {
                                      backgroundColor:
                                        "rgba(255, 255, 255, 0.95)",
                                      boxShadow:
                                        "0 0 0 2px rgba(99, 102, 241, 0.2)",
                                    },
                                  },
                                }}
                              />
                            )}
                            ListboxProps={{
                              style: {
                                borderRadius: "12px",
                                backdropFilter: "blur(20px)",
                                background: "rgba(255, 255, 255, 0.95)",
                                border: "1px solid rgba(226, 232, 240, 0.8)",
                              },
                            }}
                            PaperComponent={({ children }) => (
                              <Paper
                                sx={{
                                  borderRadius: "12px",
                                  boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
                                  mt: 1,
                                  overflow: "hidden",
                                }}
                              >
                                {children}
                              </Paper>
                            )}
                          />
                        </Box>
                      </Grow>
                    </Grid>
                  )
                )}
              </Grid>
            </Paper>
          </Fade>
          {/* Enhanced Charts Grid */}
          <Grid container spacing={2} sx={{ mb: 6 }}>
            {/* Roster Disruption Chart */}
            <Grid size={{ xs: 12, lg: 6 }}>
              <Grow in={animationTrigger} timeout={1800}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 5,
                    height: "100%",
                    minHeight: 650,
                    background: "linear-gradient(to right, #d3cce3, #e9e4f0)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(226, 232, 240, 0.8)",
                    borderRadius: "20px",
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.05)",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background:
                        "linear-gradient(135deg, rgba(255, 107, 107, 0.03) 0%, rgba(78, 205, 196, 0.03) 100%)",
                      pointerEvents: "none",
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        background: "#ff4757",
                        mr: 3,
                        animation: `${pulseAnimation} 4s infinite`,
                        boxShadow: "0 8px 25px -8px rgba(255, 71, 87, 0.4)",
                      }}
                    >
                      <BarChart3 size={24} color="white" />
                    </Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: "#2d3748",
                        letterSpacing: "0.5px",
                        fontSize: "18px",
                      }}
                    >
                      Roster Disruption Analysis
                    </Typography>
                  </Box>
                  <Box sx={{ flexGrow: 1, minHeight: 400 }}>
                    <Bar
                      data={disruptionChartData}
                      options={disruptionChartOptions}
                    />
                  </Box>
                </Paper>
              </Grow>
            </Grid>
            {/* Combined Layover and Variance Chart */}
            <Grid size={{ xs: 12, lg: 6 }}>
              <Grow in={animationTrigger} timeout={2000}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 5,
                    height: "100%",
                    minHeight: 650,
                    background: "linear-gradient(to left, #e9e4f0, #d3cce3)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(226, 232, 240, 0.8)",
                    borderRadius: "20px",
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.05)",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background:
                        "linear-gradient(135deg, rgba(83, 82, 237, 0.03) 0%, rgba(251, 191, 36, 0.03) 100%)",
                      pointerEvents: "none",
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        background: "#5352ed",
                        mr: 3,
                        animation: `${pulseAnimations} 4s infinite`,
                        boxShadow: "0 8px 25px -8px rgba(83, 82, 237, 0.4)",
                      }}
                    >
                      <TrendingUp size={24} color="white" />
                    </Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: "#2d3748",
                        letterSpacing: "0.5px",
                        fontSize: "18px",
                      }}
                    >
                      Layover Analysis & Variance
                    </Typography>
                  </Box>
                  <Box sx={{ flexGrow: 1, minHeight: 400 }}>
                    <Line
                      data={combinedChartData}
                      options={combinedChartOptions}
                    />
                  </Box>
                </Paper>
              </Grow>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </>
  );
};
export default RosterAnalysis;
