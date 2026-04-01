import { Container, Grid, Box, Typography, Paper, Skeleton } from "@mui/material";
import { useEffect, useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import Navbar from "../components/Navbar";
import AirplaneLoader from "../components/Loader/AirplaneLoader";
import { fetchInefficiencyCost } from "../app/features/InefficiencyCost/InefficiencyCostSlice";
import InefficiencyCostFIlter from "../components/Inefficiency/InefficiencyCostFIlter"; // Note: Fix typo in import if necessary
import InefficiencyTable from "../components/Inefficiency/InefficiencyTable";
import InefficiencyCrewLisTable from "../components/Inefficiency/InefficiencyCrewLisTable";
import PersonIcon from "@mui/icons-material/Person";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import MoneyOffIcon from "@mui/icons-material/MoneyOff";
import CountUp from "react-countup";
import InefficiencyCostChart from "../components/Inefficiency/InefficiencyCostChart";
import { useAuth } from "../Context/AuthUtils";

const InefficiencyCost = () => {
  const [loading, setLoading] = useState(true);

  const [crewListData, setCrewListData] = useState([]);
  const [headcountData, setHeadcountData] = useState([]);
  const [groupByRankFleetData, setGroupByRankFleetData] = useState([]);

  const [filteredHeadcountData, setFilteredHeadcountData] = useState([]);
  const [filteredGroupByRankFleetData, setFilteredGroupByRankFleetData] = useState([]);
  const [filteredCrewListData, setFilteredCrewListData] = useState([]);

  const dispatch = useDispatch();

  const { loadDate } = useAuth();

    // Extract FD Dashboard last updated date
  const InefficiencyLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "InefficiencyDashboard")?.lastupdated
    : undefined;

  // Format MonthYear to match API format (YYYY-MM)
  const formatMonthYear = (dateStr) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        return new Date().toLocaleString('en-US', {
          month: 'short',
          year: 'numeric',
        });
      }
      return date.toLocaleString('en-US', {
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return null;
    }
  };

  // Fetch data and set default filter (current month, CrewType === "FD")
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [crewList, headcount, groupByRankFleet] = await Promise.all([
          dispatch(fetchInefficiencyCost("CrewList")).unwrap(),
          dispatch(fetchInefficiencyCost("Headcount")).unwrap(),
          dispatch(fetchInefficiencyCost("GroupByRankFleet")).unwrap(),
        ]);

        // Transform Month_Year to "MMM YYYY" format
        const transformedCrewList = crewList.map((item) => ({
          ...item,
          Month_Year: formatMonthYear(item.Month_Year),
        }));
        const transformedHeadcount = headcount.map((item) => ({
          ...item,
          Month_Year: formatMonthYear(item.Month_Year),
        }));
        const transformedGroupByRankFleet = groupByRankFleet.map((item) => ({
          ...item,
          Month_Year: formatMonthYear(item.Month_Year),
        }));

        // Default filter: current month and year
        const currentDate = new Date();
        const currentMonthYear = formatMonthYear(currentDate);

        // Filter headcount and groupByRankFleet for current month and CrewType === "FD"
        const filteredHeadcount = transformedHeadcount.filter((item) => {
          const itemMonthYear = item.Month_Year;
          return itemMonthYear === currentMonthYear && item.CrewType === "FD";
        });

        const filteredGroupByRankFleet = transformedGroupByRankFleet.filter((item) => {
          const itemMonthYear = item.Month_Year;
          return itemMonthYear === currentMonthYear && item.CrewType === "FD";
        });

        const filteredCrewList = transformedCrewList.filter((item) => {
          const itemMonthYear = item.Month_Year;
          return itemMonthYear === currentMonthYear && item.CrewType === "FD";
        });

        setCrewListData(transformedCrewList);
        setHeadcountData(transformedHeadcount);
        setGroupByRankFleetData(transformedGroupByRankFleet);
        setFilteredHeadcountData(filteredHeadcount);
        setFilteredGroupByRankFleetData(filteredGroupByRankFleet);
        setFilteredCrewListData(filteredCrewList);
      } catch (error) {
        console.error("Error fetching data:", error);
        setFilteredHeadcountData([]);
        setFilteredGroupByRankFleetData([]);
        setFilteredCrewListData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const intervalId = setInterval(fetchData, 1800000); // 30 minutes
    return () => clearInterval(intervalId);
  }, [dispatch]);

  // Handle filter changes from InefficiencyCostFIlter
  const handleFilterChange = (newFilters) => {
    if (!headcountData || !groupByRankFleetData || !crewListData) return;

    // Default to current month if no month filter is applied
    const currentDate = new Date();
    const currentMonthYear = formatMonthYear(currentDate);
    const monthFilter =
      Array.isArray(newFilters.monthYear) && newFilters.monthYear.length > 0
        ? newFilters.monthYear
        : [currentMonthYear];

    // Common filter conditions for headcount and crewList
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
        item.ID &&
        item.ID !== newFilters.crewId
      ) {
        return false;
      }
      if (
        Array.isArray(newFilters.possibleReason) &&
        newFilters.possibleReason.length > 0 &&
        !newFilters.possibleReason.includes(item.PossibleReason)
      ) {
        return false;
      }
      return true;
    };

    // Filter conditions for groupByRankFleet
    const groupByRankFleetFilterConditions = (item) => {
      if (
        Array.isArray(newFilters.monthYear) &&
        newFilters.monthYear.length > 0 &&
        !newFilters.monthYear.includes(item.Month_Year)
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
        Array.isArray(newFilters.crewStatus) &&
        newFilters.crewStatus.length > 0 &&
        !newFilters.crewStatus.includes(item.CrewStatus)
      ) {
        return false;
      }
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
        Array.isArray(newFilters.fleet) &&
        newFilters.fleet.length > 0 &&
        !newFilters.fleet.includes(item.FleetType)
      ) {
        return false;
      }
      // Note: PossibleReason is not included here as it may not apply to groupByRankFleet
      return true;
    };

    // Filter headcount data
    const filteredHeadcount = headcountData.filter((item) => {
      const itemMonthYear = item.Month_Year;
      return monthFilter.includes(itemMonthYear) && commonFilterConditions(item);
    });

    // Filter groupByRankFleet data
    const filteredGroupByRankFleet = groupByRankFleetData.filter((item) => {
      return groupByRankFleetFilterConditions(item);
    });

    // Filter crewList data
    const filteredCrewList = crewListData.filter((item) => {
      const itemMonthYear = item.Month_Year;
      return monthFilter.includes(itemMonthYear) && commonFilterConditions(item);
    });

    setFilteredHeadcountData(filteredHeadcount);
    setFilteredGroupByRankFleetData(filteredGroupByRankFleet);
    setFilteredCrewListData(filteredCrewList);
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
      (sum, item) => sum + (parseInt(item.TotalHeadcount) || 0),
      0
    );
    const totalDeficit = filteredHeadcountData.reduce(
      (sum, item) => sum + (parseFloat(item.TotalDeficit) || 0),
      0
    );
    const totalInefficiencyCost = filteredHeadcountData.reduce(
      (sum, item) => sum + (parseFloat(item.TotalInefficiencyCost) || 0),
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
      <Navbar name="Inefficiency Cost" loadDate= {InefficiencyLastUpdate} />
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
              <InefficiencyCostFIlter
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
              {InefficiencyLastUpdate ? InefficiencyLastUpdate : "N/A"}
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
                  <Box sx={{ width: "100%", display: "flex", alignItems: "center" }}>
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
                          formattingFn={(value) => value.toLocaleString("en-IN")}
                        />
                      </Typography>
                    </div>
                    <PersonIcon
                      sx={{ fontSize: { xs: 40, sm: 48, md: 56 }, color: "#1B5E20" }}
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
                  <Box sx={{ width: "100%", display: "flex", alignItems: "center" }}>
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
                        Deficit Hour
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
                          formattingFn={(value) => value.toLocaleString("en-IN")}
                        />
                      </Typography>
                    </div>
                    <HourglassEmptyIcon
                      sx={{ fontSize: { xs: 40, sm: 48, md: 56 }, color: "#E65100" }}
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
                  <Box sx={{ width: "100%", display: "flex", alignItems: "center" }}>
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
                        Inefficiency Cost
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
                          formattingFn={(value) => value.toLocaleString("en-IN")}
                        />
                      </Typography>
                    </div>
                    <MoneyOffIcon
                      sx={{ fontSize: { xs: 40, sm: 48, md: 56 }, color: "#E65100" }}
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
                  background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                  borderRadius: 4,
                  boxShadow: 3,
                }}
              >
                {loading ? (
                  <AirplaneLoader message="Loading chart..." />
                ) : (
                  <Box sx={{ height: "220px", width: "100%" }}>
                    <InefficiencyCostChart
                      groupByRankFleetData={filteredGroupByRankFleetData}
                    />
                  </Box>
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 9 }}>
              <InefficiencyTable headcountData={filteredHeadcountData} loading={loading} />
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12 }}>
              <InefficiencyCrewLisTable crewListData={filteredCrewListData} loading={loading} />
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default InefficiencyCost;