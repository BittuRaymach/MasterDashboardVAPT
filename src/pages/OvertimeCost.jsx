import {
  Container,
  Grid,
  Box,
  Typography,
  Paper,
  Skeleton,
} from "@mui/material";
import { useEffect, useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import Navbar from "../components/Navbar";
import AirplaneLoader from "../components/Loader/AirplaneLoader";
import PersonIcon from "@mui/icons-material/Person";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import MoneyOffIcon from "@mui/icons-material/MoneyOff";
import CountUp from "react-countup";
import OvertimeCostFilter from "../components/OvertimeCost/OvertimeCostFilter"; // Fixed typo: FIlter -> Filter
import OvertimeCostChart from "../components/OvertimeCost/OvertimeCostChart";
import OvertimeTable from "../components/OvertimeCost/OvertimeTable";
import OvertimeCrewLisTable from "../components/OvertimeCost/OvertimeCrewLisTable";
import { fetchOvertimeCost } from "../app/features/OvertimeCost/OvertimeCostSlice";
import { useAuth } from "../Context/AuthUtils";

const OvertimeCost = () => {
  const [loading, setLoading] = useState(true);
  const [crewListData, setCrewListData] = useState([]);

  const [filteredHeadcountData, setFilteredHeadcountData] = useState([]);
  const [filteredGroupByRankFleetData, setFilteredGroupByRankFleetData] =
    useState([]);
  const [filteredCrewListData, setFilteredCrewListData] = useState([]);

  const dispatch = useDispatch();

  const { loadDate } = useAuth();

    // Extract FD Dashboard last updated date
  const OvertimeLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "OvertimeDashboard")?.lastupdated
    : undefined;

  // Format MonthYear to "MMM YYYY" (e.g., "Jan 2025")
  const formatMonthYear = (dateStr) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        return new Date().toLocaleString("en-US", {
          month: "short",
          year: "numeric",
        });
      }
      return date.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      });
    } catch {
      return null;
    }
  };

  const aggregateHeadcount = (data) => {
    const groups = {};
    data.forEach((item) => {
      const otHours = parseFloat(item.OverTime_Hours);
      if (otHours <= 0) return;
      const key = `${item.Month_Year}-${item.CrewType}-${item.CrewRank}-${item.FleetType}-${item.CrewBase}-${item.CrewStatus}`;
      if (!groups[key]) {
        groups[key] = {
          Month_Year: item.Month_Year,
          CrewType: item.CrewType,
          CrewRank: item.CrewRank,
          FleetType: item.FleetType,
          CrewBase: item.CrewBase,
          CrewStatus: item.CrewStatus,
          OverTime_HeadCount: 0,
          OverTime_Hours: 0,
          OverTime_Cost: 0,
        };
      }
      groups[key].OverTime_HeadCount += 1;
      groups[key].OverTime_Hours += otHours;
      groups[key].OverTime_Cost += parseFloat(item.OverTime_Total_Cost) || 0;
    });
    return Object.values(groups);
  };

  // Fetch data and set default filter (current month, CrewType === "FD")
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const overtimeHours = await dispatch(
          fetchOvertimeCost("OT_Hours")
        ).unwrap();

        // Default filter: current month and year
        const currentDate = new Date();
        const currentMonthYear = formatMonthYear(currentDate);

        // Transform Month_Year in data to "MMM YYYY" format
        const transformedOvertimeHours = overtimeHours.map((item) => ({
          ...item,
          Month_Year: formatMonthYear(item.Month_Year),
        }));

        // Filter crewList for current month and CrewType === "FD"
        const filteredCrewList = transformedOvertimeHours.filter((item) => {
          const itemMonthYear = item.Month_Year;
          return itemMonthYear === currentMonthYear && item.CrewType === "FD";
        });

        // Compute aggregated headcount data
        const filteredHeadcount = aggregateHeadcount(filteredCrewList);

        // Compute groupByRankFleetData for chart
        const groupByRankFleetData = filteredHeadcount.reduce((acc, item) => {
          const key = `${item.CrewRank}-${item.FleetType}`;
          if (!acc[key]) {
            acc[key] = {
              CrewRank: item.CrewRank,
              FleetType: item.FleetType,
              TotalInefficiencyCost: 0,
            };
          }
          acc[key].TotalInefficiencyCost += parseFloat(item.OverTime_Cost || 0);
          return acc;
        }, {});

        setCrewListData(transformedOvertimeHours);
        setFilteredHeadcountData(filteredHeadcount);
        setFilteredCrewListData(filteredCrewList);
        setFilteredGroupByRankFleetData(Object.values(groupByRankFleetData));
      } catch (error) {
        console.error("Error fetching data:", error);
        setFilteredHeadcountData([]);
        setFilteredCrewListData([]);
        setFilteredGroupByRankFleetData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const intervalId = setInterval(fetchData, 1800000); // 30 minutes
    return () => clearInterval(intervalId);
  }, [dispatch]);

  // Handle filter changes from OvertimeCostFilter
  const handleFilterChange = (newFilters) => {
    if (!crewListData) return;

    // Default to current month if no month filter is applied
    const currentDate = new Date();
    const currentMonthYear = formatMonthYear(currentDate);
    const monthFilter =
      Array.isArray(newFilters.monthYear) && newFilters.monthYear.length > 0
        ? newFilters.monthYear
        : [currentMonthYear];

    // Common filter conditions for crewList
    const commonFilterConditions = (item) => {
      if (
        Array.isArray(newFilters.crewType) &&
        newFilters.crewType.length > 0 &&
        !newFilters.crewType.includes(item.CrewType)
      ) {
        return false;
      }
      if (
        Array.isArray(newFilters.rank) &&
        newFilters.rank.length > 0 &&
        !newFilters.rank.includes(item.CrewRank)
      ) {
        return false;
      }
      if (
        Array.isArray(newFilters.base) &&
        newFilters.base.length > 0 &&
        !newFilters.base.includes(item.CrewBase)
      ) {
        return false;
      }
      if (
        Array.isArray(newFilters.fleet) &&
        newFilters.fleet.length > 0 &&
        !newFilters.fleet.includes(item.FleetType)
      ) {
        return false;
      }
      if (
        Array.isArray(newFilters.crewStatus) &&
        newFilters.crewStatus.length > 0 &&
        !newFilters.crewStatus.includes(item.CrewStatus)
      ) {
        return false;
      }
      if (
        newFilters.crewId !== null &&
        item.stafffNo && // Fixed typo: stafffNo -> stafffNo
        item.stafffNo !== newFilters.crewId
      ) {
        return false;
      }
      return true;
    };

    // Filter crewList data
    const filteredCrewList = crewListData.filter((item) => {
      const itemMonthYear = item.Month_Year;
      return (
        monthFilter.includes(itemMonthYear) && commonFilterConditions(item)
      );
    });

    // Compute aggregated headcount data from filtered crew list
    const filteredHeadcount = aggregateHeadcount(filteredCrewList);

    // Compute filtered groupByRankFleetData
    const groupByRankFleetData = filteredHeadcount.reduce((acc, item) => {
      const key = `${item.CrewRank}-${item.FleetType}`;
      if (!acc[key]) {
        acc[key] = {
          CrewRank: item.CrewRank,
          FleetType: item.FleetType,
          TotalInefficiencyCost: 0,
        };
      }
      acc[key].TotalInefficiencyCost += parseFloat(item.OverTime_Cost || 0);
      return acc;
    }, {});

    setFilteredHeadcountData(filteredHeadcount);
    setFilteredCrewListData(filteredCrewList);
    setFilteredGroupByRankFleetData(Object.values(groupByRankFleetData));
  };

  // Memoized statistics
  const statistics = useMemo(() => {
    if (!filteredHeadcountData || filteredHeadcountData.length === 0) {
      return {
        headCount: 0,
        totalDeficit: 0,
        totalInefficiencyCost: 0,
      };
    }
    const headCount = filteredHeadcountData.reduce(
      (sum, item) => sum + (parseInt(item.OverTime_HeadCount) || 0),
      0
    );
    const totalDeficit = filteredHeadcountData.reduce(
      (sum, item) => sum + (parseFloat(item.OverTime_Hours) || 0),
      0
    );
    const totalInefficiencyCost = filteredHeadcountData.reduce(
      (sum, item) => sum + (parseFloat(item.OverTime_Cost) || 0),
      0
    );

    return {
      headCount,
      totalDeficit,
      totalInefficiencyCost,
    };
  }, [filteredHeadcountData]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        overflow: "auto",
      }}
    >
      <Navbar name="Overtime Cost" loadDate={OvertimeLastUpdate} />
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
              <OvertimeCostFilter
                crewListData={crewListData}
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
              variant="body1"
              sx={{
                color: "#f57447",
                marginRight: 2,
                fontFamily: "Montserrat",
                textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
              }}
            >
              Updated At:
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: "#f57447",
                fontFamily: "Montserrat",
                marginRight: 2,
                textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
              }}
            >
              { OvertimeLastUpdate ? OvertimeLastUpdate : "N/A"}
            </Typography>
          </Box>
          <Grid container spacing={2} sx={{ mt: 2, mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(232, 245, 233, 0.8)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {loading ? (
                  <Box
                    sx={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="60%" height={30} />
                      <Skeleton variant="text" width="80%" height={40} />
                    </Box>
                    <Skeleton variant="circular" width={56} height={56} />
                  </Box>
                ) : (
                  <>
                    <div>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: "Montserrat",
                          fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                          color: "#1B5E20",
                          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                        }}
                      >
                        Head Count
                      </Typography>
                      <Typography
                        variant="h4"
                        sx={{
                          color: "#1B5E20",
                          fontFamily: "Montserrat",
                          fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                        }}
                      >
                        <CountUp
                          end={statistics.headCount}
                          duration={2}
                          formattingFn={(value) =>
                            value.toLocaleString("en-IN")
                          }
                        />
                      </Typography>
                    </div>
                    <PersonIcon
                      sx={{
                        fontSize: { xs: 40, sm: 48, md: 56 },
                        color: "#1B5E20",
                      }}
                    />
                  </>
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(255, 243, 224, 0.8)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {loading ? (
                  <Box
                    sx={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="60%" height={30} />
                      <Skeleton variant="text" width="80%" height={40} />
                    </Box>
                    <Skeleton variant="circular" width={56} height={56} />
                  </Box>
                ) : (
                  <>
                    <div>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: "Montserrat",
                          fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                          color: "#E65100",
                          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                        }}
                      >
                        Overtime Hours
                      </Typography>
                      <Typography
                        variant="h4"
                        sx={{
                          color: "#E65100",
                          fontFamily: "Montserrat",
                          fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                        }}
                      >
                        <CountUp
                          end={statistics.totalDeficit}
                          duration={2}
                          formattingFn={(value) =>
                            value.toLocaleString("en-IN")
                          }
                        />
                      </Typography>
                    </div>
                    <HourglassEmptyIcon
                      sx={{
                        fontSize: { xs: 40, sm: 48, md: 56 },
                        color: "#E65100",
                      }}
                    />
                  </>
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(250, 98, 9, 0.1)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {loading ? (
                  <Box
                    sx={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="60%" height={30} />
                      <Skeleton variant="text" width="80%" height={40} />
                    </Box>
                    <Skeleton variant="circular" width={56} height={56} />
                  </Box>
                ) : (
                  <>
                    <div>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: "Montserrat",
                          fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                          color: "#E65100",
                          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                        }}
                      >
                        Overtime Cost
                      </Typography>
                      <Typography
                        variant="h4"
                        sx={{
                          color: "#E65100",
                          fontFamily: "Montserrat",
                          fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                        }}
                      >
                        ₹
                        <CountUp
                          end={statistics.totalInefficiencyCost}
                          duration={2}
                          formattingFn={(value) =>
                            value.toLocaleString("en-IN")
                          }
                        />
                      </Typography>
                    </div>
                    <MoneyOffIcon
                      sx={{
                        fontSize: { xs: 40, sm: 48, md: 56 },
                        color: "#E65100",
                      }}
                    />
                  </>
                )}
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
                  boxShadow: 3,
                }}
              >
                {loading ? (
                  <AirplaneLoader message="Loading chart..." />
                ) : (
                  <Box sx={{ height: "220px", width: "100%" }}>
                    <OvertimeCostChart
                      groupByRankFleetData={filteredGroupByRankFleetData}
                    />
                  </Box>
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 9 }}>
              <OvertimeTable
                headcountData={filteredHeadcountData}
                loading={loading}
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12 }}>
              <OvertimeCrewLisTable
                crewListData={filteredCrewListData}
                loading={loading}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default OvertimeCost;
