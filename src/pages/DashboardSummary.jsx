import { useState, useEffect } from "react";
import { Box, Card, Typography } from "@mui/material";
import Sidebar from "../components/SideBar/Sidebar";
import FDCrewCard from "../components/DashboardSummary/FDCrewCard";
import CabinCrewCard from "../components/DashboardSummary/CabinCrewCard";
import TreeMapCard from "../components/DashboardSummary/TreeMapCard";
import { useDispatch, useSelector } from "react-redux";
import ProductivityChart from "../components/DashboardSummary/ProductivityChart";
import TrainerUtilizationChart from "../components/DashboardSummary/TrainerUtilizationChart";
import { fetchSummaryData } from "../app/features/SummaryData/summaryDataSlice";
import Navbar from "../components/Navbar";
import DailyCrewStatusChartFD from "../components/DashboardSummary/DailyCrewStatusChartFD";
import DailyCrewStatusChartCC from "../components/DashboardSummary/DailyCrewStatusChartCC";
import Preloader from "../components/Loader/Preloader";
import { fetchNoavSummary } from "../app/features/SummaryData/getNoavSummarySlices";
import TreeMapCCCard from "../components/DashboardSummary/TreeMapCCCard";
import { fetchFdCcHeadCount } from "../app/features/FDCCHeadCount/fdCcHeadCountSlice";
import { fetchCcHeadCount } from "../app/features/CCHeadCount/CcHeadCountSlice";
import { fetchCrewUtilization } from "../app/features/CrewUtilization/crewUtilizationSlice";
import { fetchOperationalStatistics } from "../app/features/OperationalStatistics/OperationalStatisticsSlice";
import { useAuth } from "../Context/AuthUtils";

const DashboardSummary = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const dispatch = useDispatch();

  const { data: noavData = [], status: noavStatus } = useSelector(
    (state) => state.noavSummary,
  );
  const { data: fdData = [], status: fdStatus } = useSelector(
    (state) => state.fdCcHeadCount,
  );
  const { data: ccData = [], status: ccStatus } = useSelector(
    (state) => state.ccHeadCount,
  );
  const { data: crewUtilizationData = [], status: crewUtilizationStatus } =
    useSelector((state) => state.crewUtilization);
  const {
    data: operationalStatisticsData = [],
    status: operationalStatisticsStatus,
  } = useSelector((state) => state.operationalStatistics);

  const { loadDate } = useAuth();

  const HomePageLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "HomePage")?.lastupdated
    : undefined;

  useEffect(() => {
    const fetchAllData = () => {
      return Promise.all([
        dispatch(fetchNoavSummary()).unwrap(),
        dispatch(fetchSummaryData()).unwrap(),
        dispatch(fetchFdCcHeadCount()).unwrap(),
        dispatch(fetchCcHeadCount()).unwrap(),
        dispatch(
          fetchCrewUtilization({
            statType: "CrewUtilization",
          }),
        ).unwrap(),
        dispatch(fetchOperationalStatistics("Hours")).unwrap(),
      ]);
    };

    fetchAllData();

    const intervalId = setInterval(() => {
      fetchAllData();
    }, 1800000);

    return () => clearInterval(intervalId);
  }, [dispatch]);

  const filterData = (fleetType, crewType, validStatuses) => {
    return noavData.filter(
      (item) =>
        item?.Fleet_Type === fleetType &&
        item?.crewtype === crewType &&
        validStatuses.includes(item?.crewstatus_) &&
        item?.Duty_Group === "NOAV",
    );
  };

  const validStatuses = ["Line Crew"];
  const fleetTypeB737FD = filterData("737", "FD", validStatuses);
  const fleetTypeA320FD = filterData("32F", "FD", validStatuses);

  const fleetTypeCC = noavData
    .filter(
      (item) =>
        item?.crewtype === "CC" &&
        validStatuses.includes(item?.crewstatus_) &&
        item?.Duty_Group === "NOAV",
    )
    .map((item) => ({
      ...item,
      Fleet_Display: item?.Fleet_Type,
    }));

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const isLoading = noavStatus === "loading";

  if (isLoading) {
    return <Preloader />;
  }

  return (
    <>
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <Navbar
        name="StatMach FlightOps Dashboards"
        loadDate={HomePageLastUpdate}
      />

      {/* TimeStamp HomePageLastUpdate */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "end",
          alignItems: "center",
          backgroundColor: "#f5f5f5",
          paddingTop: 0.5,
          paddingRight: 2,
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: "#f57447",
            marginRight: 1,
            fontFamily: "Montserrat",
            fontSize: { xs: "12px", sm: "13px" },
            textShadow: "1px 1px 2px rgba(0, 0, 0, 0.1)",
          }}
        >
          Updated At :{" "}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "#f57447",
            fontFamily: "Montserrat",
            fontSize: { xs: "12px", sm: "13px" },
            textShadow: "1px 1px 2px rgba(0, 0, 0, 0.1)",
          }}
        >
          {HomePageLastUpdate ? HomePageLastUpdate : "N/A"}
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "2fr 1fr",
          },
          gap: 1.5,
          padding: 1.5,
          backgroundColor: "#f5f5f5",
          // Added to prevent horizontal scroll on Mac
          overflowX: "hidden",
        }}
      >
        {/* Left Section */}
        <Box
          sx={{
            display: "grid",
            gridTemplateRows: "repeat(3, auto)",
            gap: 1.5,
            // CRITICAL FIX: minWidth: 0 prevents grid items from overflowing on Mac/Safari
            minWidth: 0,
          }}
        >
          {/* Row 1 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
              },
              gap: 1.5,
              minWidth: 0, // Fix for Mac
            }}
          >
            <FDCrewCard fdData={fdData} status={fdStatus} />
            <CabinCrewCard ccData={ccData} status={ccStatus} />
          </Box>
          {/* Row 2 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
              },
              gap: 1.5,
              minWidth: 0, // Fix for Mac
            }}
          >
            <DailyCrewStatusChartFD
              dailyCrewData={crewUtilizationData}
              status={crewUtilizationStatus}
            />
            <DailyCrewStatusChartCC
              dailyCrewData={crewUtilizationData}
              status={crewUtilizationStatus}
            />
          </Box>
          {/* Row 3 */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
              },
              gap: 1.5,
              minWidth: 0, // Fix for Mac
            }}
          >
            <TrainerUtilizationChart />
            <ProductivityChart
              productivityData={operationalStatisticsData}
              status={operationalStatisticsStatus}
            />
          </Box>
        </Box>

        {/* Right Section */}
        <Box
          sx={{
            display: "grid",
            gridTemplateRows: "auto auto",
            gap: 1.5,
            minWidth: 0, // Fix for Mac
          }}
        >
          {/* Flight Deck Non Availability Card */}
          <Card
            sx={{
              p: 1.5,
              background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
              borderRadius: "12px",
              boxShadow: 2,
              height: "auto",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
                minWidth: 0, // Fix for Mac
              }}
            >
              <TreeMapCard
                title="32F Flight Deck Non Availability"
                filteredData={fleetTypeA320FD}
                status={noavStatus}
              />
              <TreeMapCard
                title="737 Flight Deck Non Availability"
                filteredData={fleetTypeB737FD}
                status={noavStatus}
              />
            </Box>
          </Card>

          {/* Cabin Crew Non Availability Card */}
          <Card
            sx={{
              p: 1.5,
              background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
              borderRadius: "12px",
              boxShadow: 2,
              height: "auto",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
                minWidth: 0, // Fix for Mac
              }}
            >
              <TreeMapCCCard
                title="Cabin Crew Non Availability (All Fleet)"
                filteredData={fleetTypeCC}
                status={noavStatus}
              />
            </Box>
          </Card>
        </Box>
      </Box>
    </>
  );
};

export default DashboardSummary;
