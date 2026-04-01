import {
  Container,
  Grid,
  Box,
  Tabs,
  Tab,
  Typography,
  Paper,
} from "@mui/material";
import { useEffect, useState, useMemo } from "react";
import Navbar from "../components/Navbar";
import { useDispatch } from "react-redux";
import { fetchOperationalStatistics } from "../app/features/OperationalStatistics/OperationalStatisticsSlice";
import OperationalStatisticsFilter from "../components/OperationalStatistics/OperationalStatisticsFilter";
import Active from "../components/OperationalStatistics/Active";
import Published from "../components/OperationalStatistics/Published";
import ActualPlusDH from "../components/OperationalStatistics/ActualPlusDH";
import Checkout from "../components/OperationalStatistics/Checkout";
import ReactApexChart from "react-apexcharts";
import AirplaneLoader from "../components/Loader/AirplaneLoader";
import OperationalChart from "../components/OperationalStatistics/OperationalChart";
import { useAuth } from "../Context/AuthUtils";
const OperationalStatistics = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [crewGrossData, setCrewGrossData] = useState([]);
  const [crewHoursData, setCrewHoursData] = useState(null);
  const [grossFilteredData, setGrossFilteredData] = useState(null);
  const [hoursFilteredData, setHoursFilteredData] = useState(null);
  const [hoursChartFilteredData, setHoursChartFilteredData] = useState(null);

   const { loadDate } = useAuth();
      
    // Extract FD Dashboard last updated date
  const OperationalLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "OperationalProductivityDashboard")?.lastupdated
    : undefined;

  const dispatch = useDispatch();

  useEffect(() => {
    const fetchData = () => {
      setLoading(true);
      Promise.all([
        dispatch(fetchOperationalStatistics("Gross")).unwrap(),
        dispatch(fetchOperationalStatistics("Hours")).unwrap(),
      ])
        .then(([Gross, Hours]) => {
          // Get current month and year
          const currentDate = new Date();
          const currentMonthYear = currentDate.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
          });
          // Filter data for current month by default
          const filteredGross = Gross.filter((item) => {
            const itemDate = new Date(item.MonthYear).toLocaleDateString(
              "en-US",
              {
                year: "numeric",
                month: "long",
              }
            );
            return itemDate === currentMonthYear && item.CrewType === "FD";
          });
          const filteredHours = Hours.filter((item) => {
            const itemDate = new Date(item.MonthYear).toLocaleDateString(
              "en-US",
              {
                year: "numeric",
                month: "long",
              }
            );
            return itemDate === currentMonthYear && item.CrewType === "FD";
          });
          const filteredHoursChartData = Hours.filter((item) => {
            return item.CrewType === "FD";
          });

          // Initialize hoursChartFilteredData with all Hours data
          setCrewGrossData(Gross);
          setCrewHoursData(Hours);
          setGrossFilteredData(filteredGross);
          setHoursFilteredData(filteredHours);
          setHoursChartFilteredData(filteredHoursChartData); // Initialize with all hours data
        })
        .catch((error) => {
          console.error("Error fetching data: ", error);
        })
        .finally(() => {
          setLoading(false);
        });
    };
    fetchData();
    const intervalId = setInterval(fetchData, 1800000);
    return () => clearInterval(intervalId);
  }, [dispatch]);

  const handleFilterChange = (newFilters) => {
    if (!crewGrossData || !crewHoursData) return;

    // If month filter is applied, use it; otherwise use current month
    const currentDate = new Date();
    const currentMonthYear = currentDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
    const monthFilter =
      newFilters.monthYear.length > 0
        ? newFilters.monthYear
        : [currentMonthYear];

    // Filter function for common conditions
    const commonFilterConditions = (item) => {
      // Crew Type filter
      if (
        newFilters.crewType.length > 0 &&
        !newFilters.crewType.includes(item.CrewType)
      ) {
        return false;
      }
      // Rank filter
      if (
        newFilters.rank.length > 0 &&
        !newFilters.rank.includes(item.CrewRank)
      ) {
        return false;
      }
      // Base filter
      if (
        newFilters.base.length > 0 &&
        !newFilters.base.includes(item.CrewBase)
      ) {
        return false;
      }
      // Fleet Type filter
      if (
        newFilters.fleet.length > 0 &&
        !newFilters.fleet.includes(item.FleetType)
      ) {
        return false;
      }
      // Crew Status filter
      if (
        newFilters.crewStatus.length > 0 &&
        !newFilters.crewStatus.includes(item.CrewStatus)
      ) {
        return false;
      }
      return true;
    };

    // Filter Gross data
    const filtered = crewGrossData.filter((item) => {
      const formattedDate = new Date(item.MonthYear).toLocaleDateString(
        "en-US",
        {
          year: "numeric",
          month: "long",
        }
      );
      return (
        monthFilter.includes(formattedDate) && commonFilterConditions(item)
      );
    });

    // Filter Hours data with month filter
    const filteredHours = crewHoursData.filter((item) => {
      const formattedDate = new Date(item.MonthYear).toLocaleDateString(
        "en-US",
        {
          year: "numeric",
          month: "long",
        }
      );
      return (
        monthFilter.includes(formattedDate) && commonFilterConditions(item)
      );
    });

    // Filter Hours Chart data (without month filter)
    const filteredHoursChart = crewHoursData.filter(commonFilterConditions);

    setGrossFilteredData(filtered);
    setHoursFilteredData(filteredHours);
    setHoursChartFilteredData(filteredHoursChart);
  };

  const statistics = useMemo(() => {
    if (!grossFilteredData)
      return {
        grossHeadCount: "0",
        lessThanTen: "0",
        greaterThanTen: "0",
        publishedHeadCount: "0",
      };
    const formatNumber = (num) => num.toLocaleString("en-IN");
    return {
      grossHeadCount: formatNumber(
        grossFilteredData.reduce(
          (sum, item) => sum + (item.Gross_Head_Count || 0),
          0
        )
      ),
      lessThanTen: formatNumber(
        grossFilteredData.reduce(
          (sum, item) => sum + (item["HC_Actual<10"] || 0),
          0
        )
      ),
      greaterThanTen: formatNumber(
        grossFilteredData.reduce(
          (sum, item) => sum + (item["HC_Actual>0"] || 0),
          0
        )
      ),
      publishedHeadCount: formatNumber(
        grossFilteredData.reduce(
          (sum, item) => sum + (item["HC_Published>0"] || 0),
          0
        )
      ),
    };
  }, [grossFilteredData]);

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const tabButtons = ["Checkout", "Active", "Published", "Actual + DH"];

  const defaultOptions = {
    chart: {
      type: "bar",
      height: 400,
      toolbar: {
        show: false,
      },
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "45%",
        endingShape: "flat",
        borderRadius: 8,
        distributed: true,
      },
    },
    grid: {
      xaxis: {
        lines: {
          show: true,
        },
      },
      yaxis: {
        lines: {
          show: true,
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return val.toFixed(1);
      },
      style: {
        fontSize: "12px",
        fontFamily: "Montserrat",
        colors: ["#000"],
      },
    },
    stroke: {
      show: true,
      width: [0, 0, 0],
      colors: ["transparent"],
    },
    xaxis: {
      categories: ["Published", "Checkout", "Active"],
      labels: {
        style: {
          fontFamily: "Montserrat",
          fontSize: "16px",
          fontWeight: "bold",
        },
      },
      axisBorder: {
        show: true,
      },
      axisTicks: {
        show: true,
      },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 5,
      labels: {
        style: {
          fontFamily: "Montserrat",
          fontSize: "12px",
        },
        formatter: (value) => value.toFixed(0),
      },
    },
    colors: ["#00c1d4", "#005FAA", "#FA6209", "#8e24aa", "#1d8348"],
    legend: {
      show: false,
    },
    annotations: {
      yaxis: [
        {
          y: 85,
          strokeDashArray: 10,
          borderColor: "#b22222", // Darker red
          borderWidth: 2, // Thicker line
          label: {
            text: "Active Target 80",
            offsetX: 40,
            position: "right",
            style: {
              padding: 0,
              color: "#b22222", // Match label color
              fontFamily: "Montserrat",
              fontSize: "14px",
              fontWeight: "bold",
            },
          },
        },
        {
          y: 70,
          strokeDashArray: 10,
          borderColor: "#00695c", // Darker teal
          borderWidth: 2, // Thicker line
          label: {
            text: "Checkout Target 65",
            offsetX: 40,
            position: "right",
            style: {
              padding: 0,
              color: "#00695c", // Match label color
              fontFamily: "Montserrat",
              fontSize: "14px",
              fontWeight: "bold",
            },
          },
        },
      ],
    },
  };


// In OperationalStatistics.js - Update chartData calculation to exclude zeros
const chartData = useMemo(() => {
  if (!hoursFilteredData || hoursFilteredData.length === 0) {
    return {
      series: [
        {
          name: "Hours",
          data: [0, 0, 0],
        },
      ],
      options: defaultOptions,
    };
  }

  // Calculate DH average excluding zeros
  const dhData = hoursFilteredData.filter(item => item.DH_Hours > 0);
  const dhAverage = dhData.length > 0 
    ? dhData.reduce((sum, item) => sum + item.DH_Hours, 0) / dhData.length 
    : 0;

  const options = {
    ...defaultOptions,
    annotations: {
      ...defaultOptions.annotations,
      yaxis: [
        ...defaultOptions.annotations.yaxis,
        {
          y: dhAverage,
          strokeDashArray: 5,
          borderWidth: 2,
          borderColor: "#d100b8",
          label: {
            text: `DH = ${dhAverage.toFixed(1)}`,
            position: "right",
            offsetX: 35,
            style: {
              fontFamily: "Montserrat",
              fontSize: "12px",
              fontWeight: "bold",
              background: "#fff",
              color: "#d100b8",
              padding: 0,
            },
          },
        },
      ],
    },
  };

  // Calculate averages excluding zeros
  const calculateAverage = (field) => {
    const filtered = hoursFilteredData.filter(item => item[field] > 0);
    return filtered.length > 0 
      ? filtered.reduce((sum, item) => sum + item[field], 0) / filtered.length 
      : 0;
  };

  const averages = {
    published: calculateAverage("Pub_Hours"),
    checkout: calculateAverage("Act > 10_Hours"),
    active: calculateAverage("Active_Hours"),
  };

  const series = [
    {
      name: "Hours",
      data: [averages.published, averages.checkout, averages.active],
    },
  ];

  return {
    series,
    options,
  };
}, [hoursFilteredData]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        overflow: "auto",
      }}
    >
      <Navbar name={"Operational Statistics"} loadDate= {OperationalLastUpdate} />
      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          backgroundColor: "#F5F5F5",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Container
          maxWidth={false}
          sx={{
            py: { xs: 1, md: 2 },
            px: { xs: 1, md: 3 },
            flex: 1,
            display: "flex",
            flexDirection: "column",
            maxWidth: "2000px",
            margin: "0 auto",
          }}
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <OperationalStatisticsFilter
                crewGrossData={crewGrossData}
                onFilterChange={handleFilterChange}
              />
            </Grid>
          </Grid>
          <Box
            sx={{
              display: "flex",
              justifyContent: "end",
              alignItems: "center",
              backgroundColor: "#f5f5f5",
            }}
          >
            <Typography
              variant="body"
              sx={{
                color: "#f57447",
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
                color: "#f57447",
                fontFamily: "Montserrat",
                marginRight: 2,
                textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
              }}
            >
              {OperationalLastUpdate ? OperationalLastUpdate : "N/A"}
            </Typography>
          </Box>
          {/* Statistics Cards */}
          <Grid container spacing={2} sx={{ mt: 2, mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(232, 245, 233, 0.8)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                    color: "#1B5E20",
                  }}
                >
                  Gross Head Count
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    color: "#1B5E20",
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                  }}
                >
                  {statistics.grossHeadCount}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(255, 243, 224, 0.8)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                    color: "#E65100",
                  }}
                >
                  &lt; 10 Hours Head Count
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    color: "#E65100",
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                  }}
                >
                  {statistics.lessThanTen}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(250, 98, 9, 0.1)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                    color: "#E65100",
                  }}
                >
                  &gt; 10 Hours Head Count
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    color: "#E65100",
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                  }}
                >
                  {statistics.greaterThanTen}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(0, 193, 212, 0.1)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                    color: "#006064",
                  }}
                >
                  Published Head Count
                </Typography>
                <Typography
                  variant="h4"
                  sx={{
                    color: "#006064",
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                  }}
                >
                  {statistics.publishedHeadCount}
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 3 }} sx={{ height: "100%" }}>
              <Paper
                sx={{
                  p: 2,
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  background:
                    "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                  borderRadius: 4,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ mb: 2, fontFamily: "Montserrat" }}
                >
                  Operational Statistics
                </Typography>
                {loading ? (
                  <AirplaneLoader message="" />
                ) : (
                  <Box sx={{ height: "400px" }}>
                    <ReactApexChart
                      options={chartData.options}
                      series={chartData.series}
                      type="bar"
                      height="100%"
                    />
                  </Box>
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 9 }}>
              {/* Tabs */}
              <Box sx={{ mt: 2, borderColor: "divider" }}>
                <Tabs
                  value={selectedTab}
                  onChange={handleTabChange}
                  variant="fullWidth"
                  sx={{
                    "& .MuiTab-root": {
                      fontFamily: "Montserrat",
                      fontSize: { xs: "0.8rem", sm: "0.9rem", md: "1rem" },
                      fontWeight: 600,
                      color: "#666",
                      backgroundColor: "#f5f5f5", // Button-like background
                      border: "1px solid #ddd", // Border for button effect
                      borderRadius: "8px", // Rounded corners
                      margin: "0 4px", // Spacing between tabs
                      padding: "8px 16px", // Button-like padding
                      transition: "all 0.3s ease", // Smooth hover/click transition
                      "&:hover": {
                        backgroundColor: "#e0e0e0", // Hover effect
                      },
                      "&.Mui-selected": {
                        color: "#fff", // Selected text color
                        backgroundColor: "#FF6322", // Selected button background
                        borderColor: "#FF6322", // Match border to selected color
                      },
                    },
                    "& .MuiTabs-indicator": {
                      display: "none", // Hide default underline indicator
                    },
                  }}
                >
                  {tabButtons.map((label, index) => (
                    <Tab
                      key={index}
                      label={label}
                      sx={{ textTransform: "none" }}
                    />
                  ))}
                </Tabs>
              </Box>
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  bgcolor: "white",
                  borderRadius: 2,
                  boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
                  flex: 1,
                  minHeight: "400px",
                  overflow: "auto",
                }}
              >
                {selectedTab === 0 && (
                  <Checkout
                    hoursFilteredData={hoursFilteredData}
                    // hoursChartFilteredData={hoursChartFilteredData}
                    loading={loading}
                  />
                )}
                {selectedTab === 1 && (
                  <Active
                    hoursFilteredData={hoursFilteredData}
                    loading={loading}
                  />
                )}
                {selectedTab === 2 && (
                  <Published
                    hoursFilteredData={hoursFilteredData}
                    loading={loading}
                  />
                )}
                {selectedTab === 3 && (
                  <ActualPlusDH
                    hoursFilteredData={hoursFilteredData}
                    loading={loading}
                  />
                )}
              </Box>
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12 }}>
              <OperationalChart
                hoursChartFilteredData={hoursChartFilteredData}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};
export default OperationalStatistics;
