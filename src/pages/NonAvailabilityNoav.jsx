import {
  AppBar,
  Box,
  Container,
  Grid,
  Typography,
  LinearProgress,
} from "@mui/material";
import Navbar from "../components/Navbar";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import NonAvailabilityNoavFilters from "../components/NonAvailabilityNoav/NonAvailabilityNoavFilters";
import NonAvailabilityNoavTreeMapChart from "../components/NonAvailabilityNoav/NonAvailabilityNoavTreeMapChart";
import NonAvailabilityNoavTable from "../components/NonAvailabilityNoav/NonAvailabilityNoavTable";
import { useDispatch, useSelector } from "react-redux";
import { Bounce, toast } from "react-toastify";
import { fetchNoavPercent } from "../app/features/NonAvailabilityNoav/getNoavPercentSlice";
import TrendChart from "../components/NonAvailabilityNoav/Trends/TrendChart";
import { fetchNoavAnP } from "../app/features/NonAvailabilityNoav/getNoavAnPSlice";
import { fetchNoavPareto } from "../app/features/NonAvailabilityNoav/getNoavParetoSlice";
import { fetchContUncont } from "../app/features/NonAvailabilityNoav/getContUncontSlice";
import ControlUncontrolTrendChart from "../components/NonAvailabilityNoav/ControlUncontrolTrendChart";
import { fetchNoavCount } from "../app/features/NonAvailabilityNoav/getNoavCountSlice";
import { useAuth } from "../Context/AuthUtils";

const NonAvailabilityNoav = () => {
  const dispatch = useDispatch();
  const { data: tableData, status: tableStatus } = useSelector(
    (state) => state.noavcount
  );
  const { data: percentData, status: percentStatus } = useSelector(
    (state) => state.noavpercent
  );

  const { data: noavAnP } = useSelector((state) => state.noavAnP);
  const { data: contuncont } = useSelector((state) => state.contuncont);

  const { loadDate } = useAuth();

  // Extract FD Dashboard last updated date
  const NOAVLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "NOAVDashboard")?.lastupdated
    : undefined;

  const isToastVisible = useRef(false);
  const isMounted = useRef(false);

  const getCurrentDate = useCallback(() => {
    return new Date().toISOString().split("T")[0]; // Formats as YYYY-MM-DD
  }, []);

  const [filters, setFilters] = useState({
    crewStatus: [],
    crewType: "",
    activityCode: [],
    dutyGroup: [],
    base: [],
    rank: [],
    fleet: [],
    fromDate: getCurrentDate(),
    toDate: getCurrentDate(),
  });

  const [viewMode, setViewMode] = useState("count");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Helper function to create dynamic filter object
  const getDynamicFilters = useCallback((filtersToUse) => {
    const dynamicFilters = {
      StartDate: filtersToUse.fromDate,
      EndDate: filtersToUse.toDate,
    };

    // Only include filters with valid, non-empty values
    if (filtersToUse.base.length > 0)
      dynamicFilters.Base = filtersToUse.base.join(",");
    if (filtersToUse.rank.length > 0)
      dynamicFilters.Rank = filtersToUse.rank.join(",");
    if (filtersToUse.fleet.length > 0)
      dynamicFilters.FleetType = filtersToUse.fleet.join(",");
    if (filtersToUse.crewType) dynamicFilters.CrewType = filtersToUse.crewType;
    if (filtersToUse.dutyGroup.length > 0)
      dynamicFilters.DutyGroup = filtersToUse.dutyGroup.join(",");
    if (filtersToUse.crewStatus.length > 0)
      dynamicFilters.CrewStatus = filtersToUse.crewStatus.join(",");
    if (filtersToUse.activityCode.length > 0)
      dynamicFilters.ActivityTypeCode = filtersToUse.activityCode.join(",");

    return dynamicFilters;
  }, []);

  // Simulate loading progress
  useEffect(() => {
    let interval;
    if (isLoading) {
      setLoadingProgress(0);
      interval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 90) {
            return prev; // Cap at 90% until loading completes
          }
          return prev + 10; // Increment by 10% every 200ms
        });
      }, 200);
    } else {
      setLoadingProgress(100); // Complete progress when loading finishes
      setTimeout(() => setLoadingProgress(0), 400); // Reset after brief display
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Set isMounted flag when component mounts
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Apply filters to data and update activityCodeWiseFilteredData
  const applyFilters = useCallback(
    (filtersToApply) => {
      if (!tableData || tableData.length === 0) {
        return [];
      }

      const {
        fromDate,
        toDate,
        crewType,
        crewStatus,
        activityCode,
        dutyGroup,
        base,
        rank,
        fleet,
      } = filtersToApply;

      const filtered = tableData.filter((item) => {
        const itemDate = item.Date || getCurrentDate();
        const isWithinDateRange = itemDate >= fromDate && itemDate <= toDate;

        const isRankAndCrewTypeValid = () => {
          if (crewType === "FD") {
            return ["CP", "FO"].includes(item.CrewRank);
          } else if (crewType === "CC") {
            return ["CC", "SCC", "TRCC"].includes(item.CrewRank);
          }
          return true;
        };

        return (
          isWithinDateRange &&
          isRankAndCrewTypeValid() &&
          (!crewStatus.length || crewStatus.includes(item.CrewStatus_)) &&
          (!crewType || item.CrewType === crewType) &&
          (!activityCode.length || activityCode.includes(item.Activity_Code)) &&
          (!dutyGroup.length || dutyGroup.includes(item.Duty_Group)) &&
          (!base.length || base.includes(item.CrewBase)) &&
          (!rank.length || rank.includes(item.CrewRank)) &&
          (!fleet.length || fleet.includes(item.Fleet_Type))
        );
      });

      // Create unique activity code data
      const uniqueData = Array.from(
        new Map(
          filtered.map((item) => [item.DutyDesc + item.Activity_Code, item])
        )
      )
        .map(([, item]) => (
          {
          DutyDesc: item.DutyDesc,
          Activity_Code: item.Activity_Code,
          Controllability: item.Controllability,
        }))
        .sort((a, b) => a.Activity_Code.localeCompare(b.Activity_Code));

      return uniqueData;
    },
    [tableData, getCurrentDate]
  );

  // Memoized activityCodeWiseFilteredData
  const activityCodeWiseFilteredData = useMemo(() => {
    return applyFilters(filters);
  }, [filters, applyFilters]);

  // Check if any optional filters are applied
  const hasOptionalFilters = useCallback((filtersToCheck) => {
    return (
      filtersToCheck.base.length > 0 ||
      filtersToCheck.rank.length > 0 ||
      filtersToCheck.fleet.length > 0 ||
      filtersToCheck.crewType ||
      filtersToCheck.dutyGroup.length > 0 ||
      filtersToCheck.crewStatus.length > 0 ||
      filtersToCheck.activityCode.length > 0
    );
  }, []);

  // Fetch and filter data wrapped in useCallback
  const fetchAndFilterData = useCallback(
    async (resetFilters = false) => {
      if (!isMounted.current) return; // Prevent API calls if unmounted
      setIsLoading(true);
      try {
        const filtersToUse = resetFilters
          ? {
              crewStatus: [],
              crewType: "",
              activityCode: [],
              dutyGroup: [],
              base: [],
              rank: [],
              fleet: [],
              fromDate: getCurrentDate(),
              toDate: getCurrentDate(),
            }
          : filters;

        if (resetFilters) {
          setFilters(filtersToUse);
        }

        // Only include filters if optional filters are applied
        const dynamicFilters = hasOptionalFilters(filtersToUse)
          ? getDynamicFilters(filtersToUse)
          : {
              StartDate: filtersToUse.fromDate,
              EndDate: filtersToUse.toDate,
            };

        await Promise.all([
          dispatch(fetchNoavCount(dynamicFilters)).unwrap(),
          dispatch(fetchNoavPercent(dynamicFilters)).unwrap(),
          dispatch(fetchNoavAnP(dynamicFilters)).unwrap(),
          dispatch(fetchNoavPareto(dynamicFilters)).unwrap(),
          dispatch(fetchContUncont(dynamicFilters)).unwrap(),
        ]);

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
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to fetch data!", {
          position: "top-center",
          autoClose: 1000,
          theme: "colored",
          transition: Bounce,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, filters, getCurrentDate, getDynamicFilters, hasOptionalFilters]
  );

  // Periodic data refresh
  useEffect(() => {
    // Only fetch data if component is mounted and both statuses are "idle"
    if (
      isMounted.current &&
      tableStatus === "idle" &&
      percentStatus === "idle"
    ) {
      fetchAndFilterData();
    }

    // Set up periodic refresh every 30 minutes
    const intervalId = setInterval(() => {
      if (isMounted.current) {
        fetchAndFilterData();
      }
    }, 1800000); // 30 minutes

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, [tableStatus, percentStatus, fetchAndFilterData]);

  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => {
      // Ensure activityCode is always an array
      const newValue =
        filterName === "activityCode"
          ? Array.isArray(value)
            ? value
            : [value]
          : value;
      const newFilters = { ...prev, [filterName]: newValue };

      if (filterName === "rank") {
        if (value.includes("CP") || value.includes("FO")) {
          newFilters.crewType = "FD";
        } else if (
          value.includes("CC") ||
          value.includes("SCC") ||
          value.includes("TRCC")
        ) {
          newFilters.crewType = "CC";
        }
      } else if (filterName === "crewType") {
        if (value === "FD") {
          newFilters.rank = newFilters.rank.filter((rank) =>
            ["CP", "FO"].includes(rank)
          );
        } else if (value === "CC") {
          newFilters.rank = newFilters.rank.filter((rank) =>
            ["CC", "SCC", "TRCC"].includes(rank)
          );
        }
      }

      return newFilters;
    });
  };

  const handleResetFilters = () => {
    fetchAndFilterData(true);
  };

  const handleApplyFilters = () => {
    fetchAndFilterData();
  };

  // Determine if fromDate and toDate are the same day
  const isSameDay = filters.fromDate === filters.toDate;

  return (
    <>
      <Navbar name="Non Availability Distribution" loadDate={NOAVLastUpdate} />
      <Container
        maxWidth="xxl"
        sx={{
          padding: 2,
          backgroundColor: "#f5f5f5",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <AppBar
          position="sticky"
          sx={{
            top: 0,
            zIndex: 1,
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            backdropFilter: "blur(10px)",
            borderTopLeftRadius: "25px",
            borderTopRightRadius: "25px",
            padding: 1,
          }}
        >
          <NonAvailabilityNoavFilters
            data={tableData}
            activityCodeWiseFilteredData={activityCodeWiseFilteredData}
            selectedCrewType={filters.crewType}
            selectedCrewStatus={filters.crewStatus}
            selectedActivityCode={filters.activityCode || []} // Ensure array
            selectedDutyGroup={filters.dutyGroup}
            selectedBase={filters.base}
            selectedRank={filters.rank}
            selectedFleet={filters.fleet}
            onCrewTypeChange={(value) => handleFilterChange("crewType", value)}
            onActivityCodeChange={(value) =>
              handleFilterChange("activityCode", value)
            }
            onDutyGroupChange={(value) =>
              handleFilterChange("dutyGroup", value)
            }
            onCrewStatusChange={(value) =>
              handleFilterChange("crewStatus", value)
            }
            onBaseChange={(value) => handleFilterChange("base", value)}
            onRankChange={(value) => handleFilterChange("rank", value)}
            onFleetChange={(value) => handleFilterChange("fleet", value)}
            onFromDateChange={(value) => handleFilterChange("fromDate", value)}
            onToDateChange={(value) => handleFilterChange("toDate", value)}
            onResetFilters={handleResetFilters}
            onApplyFilters={handleApplyFilters}
            disabled={isLoading}
          />
          <Box
            sx={{
              display: "flex",
              justifyContent: "end",
              alignItems: "center",
              marginBottom: 1,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                marginRight: 2,
              }}
            >
              <button
                style={{
                  backgroundColor: viewMode === "count" ? "#f57447" : "#ccc",
                  color: viewMode === "count" ? "#fff" : "#000",
                  border: "none",
                  borderRadius: "5px",
                  padding: "5px 10px",
                  cursor: "pointer",
                  fontFamily: "Montserrat",
                  textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
                  marginRight: "8px",
                  boxShadow: "0 2px 4px rgba(0, 0, 0, 0.4)",
                }}
                onClick={() => setViewMode("count")}
                disabled={isLoading}
              >
                Count
              </button>
              <button
                style={{
                  backgroundColor:
                    viewMode === "percentage" ? "#f57447" : "#ccc",
                  color: viewMode === "percentage" ? "#fff" : "#000",
                  border: "none",
                  borderRadius: "5px",
                  padding: "5px 10px",
                  cursor: "pointer",
                  fontFamily: "Montserrat",
                  textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
                  boxShadow: "0 2px 4px rgba(0, 0, 0, 0.4)",
                }}
                onClick={() => setViewMode("percentage")}
                disabled={isLoading}
              >
                Percentage
              </button>
            </Box>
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
              {NOAVLastUpdate ? NOAVLastUpdate : "N/A"}
            </Typography>
          </Box>
        </AppBar>

        {isLoading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              marginTop: 30,
              flexDirection: "column",
              width: "100%",
              maxWidth: 800,
              mx: "auto",
            }}
          >
            <LinearProgress
              variant="determinate"
              value={loadingProgress}
              sx={{
                width: "100%",
                height: 20,
                borderRadius: 4,
                border: "1px solid #f57447",
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                "& .MuiLinearProgress-bar": {
                  backgroundColor: "#f57447",
                  transition: "transform 0.3s ease-in-out",
                },
              }}
            />
            <Typography
              variant="h4"
              sx={{
                marginTop: 2,
                color: "#f57447",
                fontFamily: "Montserrat",
                textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
              }}
            >
              Data Loading..... {Math.round(loadingProgress)}%
            </Typography>
          </Box>
        ) : (
          <>
            {/* New ControlUncontrolTrendChart component placed above TreeMap */}
            <Box sx={{ marginTop: 2, marginBottom: 2 }}>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "Montserrat",
                  fontWeight: "bold",
                  textAlign: "center",
                  marginBottom: 1,
                  background:
                    "linear-gradient(to right, #f97316, #ef4444, #ec4899)",
                  borderRadius: 3,
                  color: "#fff",
                  textShadow: "1px 1px 3px rgba(0, 0, 0, 0.8)",
                }}
              >
                Non Availability Trends - Controllable vs Uncontrollable
              </Typography>
              <ControlUncontrolTrendChart data={contuncont} />
            </Box>

            <Box sx={{ my: 2, alignItems: "center" }}>
              <NonAvailabilityNoavTreeMapChart
                filteredData={percentData}
                tableData={tableData}
                status={percentStatus}
                viewMode={viewMode}
              />
            </Box>
            <Box>
              <Grid container spacing={2} sx={{ my: 2 }}>
                {isSameDay ? (
                  <>
                    <Grid size={{ xs: 12, sm: 9 }}>
                      <NonAvailabilityNoavTable
                        filteredData={tableData}
                        status={tableStatus}
                        viewMode={viewMode}
                      />
                    </Grid>
                    {/* Controllable vs Uncontrollable NOAV */}
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <TrendChart filteredData={noavAnP} />
                    </Grid>
                  </>
                ) : (
                  <>
                    <Grid size={{ xs: 12 }}>
                      <NonAvailabilityNoavTable
                        filteredData={tableData}
                        status={tableStatus}
                        viewMode={viewMode}
                      />
                    </Grid>
                    {/* Controllable vs Uncontrollable NOAV */}
                    <Grid size={{ xs: 12 }}>
                      <TrendChart filteredData={noavAnP} />
                    </Grid>
                  </>
                )}
              </Grid>
            </Box>
          </>
        )}
      </Container>
    </>
  );
};

export default NonAvailabilityNoav;