import { lazy, Suspense, useEffect, useState } from "react";
import {
  AppBar,
  Drawer,
  IconButton,
  Toolbar,
  useMediaQuery,
  Box,
  Container,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Navbar from "../components/Navbar";
import DocumentExpiryTrackerFilter from "../components/DocumentExpiryTracker/DocumentExpiryTrackerFilter";
import DocumentExpirySummaryCard from "../components/DocumentExpiryTracker/DocumentExpirySummaryCard";
const DocumentCrewListTable = lazy(() =>
  import("../components/DocumentExpiryTracker/DocumentCrewListTable")
);
import DocumentExpiryChart from "../components/DocumentExpiryTracker/DocumentExpiryChart/DocumentExpiryChart";
import DocumentExpiryBifurcation from "../components/DocumentExpiryTracker/DocumentExpiryBifurcation";
import { fetchDocumentExpiry } from "../app/features/DocumentExpiry/documentExpirySlice";
import { useDispatch, useSelector } from "react-redux";
import DocumentAEPTable from "../components/DocumentExpiryTracker/DocumentAEPTable/DocumentAEPTable";
import DocumentAEPFilter from "../components/DocumentExpiryTracker/DocumentAEPTable/DocumentAEPFilter";
import { fetchAepVerification } from "../app/features/DocumentExpiry/getAepVerificationSlice";
import AepExpirySummaryCard from "../components/DocumentExpiryTracker/DocumentAEPTable/AepExpirySummaryCard";
import DocumentPVCTable from "../components/DocumentExpiryTracker/DocumentAEPTable/DocumentPVCTable";
import DocumentLicenseFilter from "../components/DocumentExpiryTracker/DocumentLicenseTable/DocumentLicenseFilter";
import DocumentLicenseTable from "../components/DocumentExpiryTracker/DocumentLicenseTable/DocumentLicenseTable";
import LicenseExpirySummaryCard from "../components/DocumentExpiryTracker/DocumentLicenseTable/LicenseExpirySummaryCard";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  Zoom,
} from "@mui/material";
import { ArrowForward, ChevronRight } from "@mui/icons-material";
import { useAuth } from "../Context/AuthUtils";

// Simple Progress Bar Loader
const ProgressLoader = () => {
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("Loading...");

  useEffect(() => {
    const messages = [
      "Loading...",
      "Initializing...",
      "Fetching Data...",
      "Almost Ready...",
    ];

    let messageIndex = 0;
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setLoadingText(messages[messageIndex]);
    }, 1500);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 15;
      });
    }, 200);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
        overflow: "hidden",
      }}
    >
      {/* Title */}
      <Typography
        variant="h4"
        sx={{
          color: "#c71b27ff",
          fontFamily: "Montserrat",
          fontWeight: 700,
          textAlign: "center",
          marginBottom: 4,
          textShadow: "1px 1px 3px rgba(0,0,0,0.1)",
        }}
      >
        DOC/QUAL EXPIRY TRACKER
      </Typography>

      {/* Progress Bar Container */}
      <Box
        sx={{
          width: "400px",
          maxWidth: "80vw",
          marginBottom: 3,
        }}
      >
        {/* Progress Bar Background */}
        <Box
          sx={{
            width: "100%",
            height: "8px",
            backgroundColor: "rgba(255, 255, 255, 0.3)",
            borderRadius: "4px",
            overflow: "hidden",
            position: "relative",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          {/* Progress Bar Fill */}
          <Box
            sx={{
              height: "100%",
               background:
                "linear-gradient(90deg, #22c55e 0%, #16a34a 50%, #22c55e 100%)",
              borderRadius: "4px",
              transition: "width 0.3s ease-out",
              width: `${Math.min(progress, 100)}%`,
              position: "relative",
              "&::after": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)",
                animation: "shimmer 2s infinite",
              },
              "@keyframes shimmer": {
                "0%": { transform: "translateX(-100%)" },
                "100%": { transform: "translateX(100%)" },
              },
            }}
          />
        </Box>

        {/* Progress Percentage */}
        <Typography
          variant="body2"
          sx={{
            color: "#666",
            fontFamily: "Montserrat",
            fontWeight: 500,
            textAlign: "center",
            marginTop: 1,
          }}
        >
          {Math.round(Math.min(progress, 100))}%
        </Typography>
      </Box>

      {/* Loading Text */}
      <Typography
        variant="h6"
        sx={{
          color: "#666",
          fontFamily: "Montserrat",
          fontWeight: 400,
          textAlign: "center",
          animation: "fadeInOut 0.8s ease-in-out infinite",
          "@keyframes fadeInOut": {
            "0%, 100%": { opacity: 0.7 },
            "50%": { opacity: 1 },
          },
        }}
      >
        {loadingText}
      </Typography>
    </Box>
  );
};

const DocumentExpiryTracker = () => {
  const [openDrawer, setOpenDrawer] = useState(false);
  const isSmallScreen = useMediaQuery("(max-width:600px)");
  const dispatch = useDispatch();
  const { userAccessData } = useAuth(); // coming from context api
  const { data, status } = useSelector((state) => state.documentExpiry);
  const { data: aepData, status: aepStatus } = useSelector(
    (state) => state.aepVerification
  );

  const { loadDate } = useAuth();

  // Extract FD Dashboard last updated date
  const docQualLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "Doc/QualDashboard")
        ?.lastupdated
    : undefined;

  // State for filters and filtered data
  const [filters, setFilters] = useState({
    crewId: "",
    documentType: ["AEP"], // Default selected document type
    crewType: [],
    crewStatus: [],
    base: [],
    fleet: [],
    rank: [],
  });
  const [filteredData, setFilteredData] = useState([]);
  const [statsToggle, setStatsToggle] = useState("overall");
  const [crewID, setCrewID] = useState({ crewId: "" });
  const [aepFilterData, setAepFilterData] = useState([]);
  const [licenseFilterData, setLicenseFilterData] = useState([]);
  const [licenseData, setLicenseData] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [userAccessStatus, setUserAccessStatus] = useState("loading");
  const [appInitialized, setAppInitialized] = useState(false);

  // Fetch document expiry and AEP verification data on mount
  useEffect(() => {
    const fetchData = async () => {
      setUserAccessStatus("loading");
      try {
        await dispatch(fetchDocumentExpiry()).unwrap();
        await dispatch(fetchAepVerification()).unwrap();
        setUserAccessStatus("success");
      } catch (error) {
        console.log("error:", error);
        setUserAccessStatus("error");
      }
    };
    fetchData();
  }, [dispatch]);

  // Determine button visibility based on userAccessData
  const isActive = userAccessData[0]?.is_active === true;
  const viewerDashboards =
    Array.isArray(userAccessData) && userAccessData[0]?.viewer_dashboards
      ? userAccessData[0].viewer_dashboards
          .split(",")
          .map((item) => item.trim())
      : [];
  const adminDashboards =
    Array.isArray(userAccessData) && userAccessData[0]?.admin_dashboards
      ? userAccessData[0].admin_dashboards.split(",").map((item) => item.trim())
      : [];

  const showAEPButton = isActive && viewerDashboards.includes("AEP");
  const showLicenseButton = isActive && viewerDashboards.includes("Licensing");
  const showDashboard = isActive && viewerDashboards.includes("Expiry");

  // Single effect to handle all initialization logic
  useEffect(() => {
    // Only proceed when user access is determined and all data is loaded
    if (
      userAccessStatus === "success" &&
      (status === "succeeded" || status === "idle") &&
      (aepStatus === "succeeded" || aepStatus === "idle")
    ) {
      // Determine the appropriate section based on user access
      if (showDashboard && !showAEPButton && !showLicenseButton) {
        // Auto-navigate to dashboard if it's the only option
        setActiveSection("dashboard");
        setOpenDialog(false);
      } else if (showDashboard || showAEPButton || showLicenseButton) {
        // Show dialog if user has multiple options
        setOpenDialog(true);
      }

      // Mark app as fully initialized
      setAppInitialized(true);
    }
  }, [
    userAccessStatus,
    status,
    aepStatus,
    showDashboard,
    showAEPButton,
    showLicenseButton,
  ]);

  const toggleDrawer = (open) => () => {
    setOpenDrawer(open);
  };

  // Function to apply filters to data
  useEffect(() => {
    const applyFilters = (data, filters) => {
      return data.filter((item) => {
        return (
          (!filters.crewId.length ||
            item.ID?.toString().includes(filters.crewId)) &&
          (!filters.crewType.length ||
            filters.crewType.includes(item.CrewType)) &&
          (!filters.rank.length || filters.rank.includes(item.RankCode)) &&
          (!filters.documentType.length ||
            filters.documentType.includes(item.DocType)) &&
          (!filters.base.length || filters.base.includes(item.Base)) &&
          (!filters.fleet.length || filters.fleet.includes(item.FleetType)) &&
          (!filters.crewStatus.length ||
            filters.crewStatus.includes(item.CrewStatus))
        );
      });
    };

    const documentTypes = ["ATPL", "CPL", "IREND", "ELP", "MEDICAL"];
    const documentTypeWiseData = data
      ? data.filter((item) => documentTypes.includes(item.DocType))
      : [];
    setLicenseData(documentTypeWiseData);

    if (data && Array.isArray(data)) {
      const filtered = applyFilters(data, filters);
      setFilteredData(filtered);
    }
  }, [data, filters]);

  // Handle filter changes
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

  const handleToggleChange = (_, value) => {
    if (value) setStatsToggle(value);
  };

  // Handles reset filters
  const handleResetFilters = () => {
    setFilters({
      crewId: "",
      documentType: ["AEP"],
      crewType: [],
      crewStatus: [],
      base: [],
      fleet: [],
      rank: [],
    });
    setStatsToggle("overall");
  };

  const handleDialogAction = (section) => {
    setActiveSection(section);
    setOpenDialog(false);
  };

  const handleHome = () => {
    window.location.href = "/"; // Redirect to the home page
  };

  // Show loader only when app is not fully initialized
  if (!appInitialized) {
    return <ProgressLoader />;
  }

  return (
    <>
      {/* Popup Dialog for AEP and License Work Flow */}
      <Dialog
        open={openDialog}
        TransitionComponent={Zoom}
        transitionDuration={500}
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: 24,
            border: "2px solid #e5e7eb",
            maxWidth: "100%",
            p: 4,
            transformOrigin: "center",
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          },
        }}
        BackdropProps={{
          sx: {
            bgcolor: "rgba(0, 0, 0, 0.4)",
            backdropFilter: "blur(5px)",
            transition: "opacity 300ms ease-in-out",
          },
        }}
      >
        <DialogTitle
          sx={{ textAlign: "center", pb: 1, borderBottom: "2px solid #FF8C00" }}
        >
          <ArrowBackIcon
            sx={{
              color: "#6D6E71",
              fontSize: 40,
              display: "flex",
              justifyContent: "start",
              cursor: "pointer",
              mb: 2,
            }}
            onClick={handleHome}
          />
          <Typography
            variant="h4"
            fontWeight="bold"
            color="#FF8C00"
            sx={{ textTransform: "uppercase", fontFamily: "Montserrat" }}
          >
            DOC/QUAL EXPIRY TRACKER
          </Typography>
        </DialogTitle>
        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 2 }}
        >
          {showDashboard && (
            <Button
              fullWidth
              variant="contained"
              color="success"
              onClick={() => handleDialogAction("dashboard")}
              sx={{
                py: 1.5,
                borderRadius: 2,
                textTransform: "uppercase",
                fontWeight: 600,
                fontFamily: "Montserrat",
                bgcolor: "#22c55e",
                color: "#ffffff",
                "&:hover": {
                  bgcolor: "#16a34a",
                  transform: "scale(1.05)",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)",
                },
                transition: "transform 200ms, box-shadow 200ms",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
              endIcon={<ChevronRight />}
            >
              DASHBOARD
            </Button>
          )}
          {isActive && (showAEPButton || showLicenseButton) && (
            <Box sx={{ borderBottom: "1px solid #e5e7eb", my: 1 }} />
          )}
          {showLicenseButton && (
            <Button
              fullWidth
              variant="contained"
              color="primary"
              onClick={() => handleDialogAction("Licensing")}
              sx={{
                py: 1.5,
                borderRadius: 2,
                textTransform: "uppercase",
                fontWeight: 600,
                fontFamily: "Montserrat",
                bgcolor: "#FF8C00",
                color: "#ffffff",
                "&:hover": {
                  bgcolor: "#ff6322",
                  transform: "scale(1.05)",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                },
                transition: "transform 200ms, box-shadow 200ms",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
              endIcon={<ArrowForward />}
            >
              LICENSE WORK FLOW
            </Button>
          )}
          {showLicenseButton && showAEPButton && (
            <Box sx={{ borderBottom: "1px solid #e5e7eb", my: 1 }} />
          )}
          {showAEPButton && (
            <Button
              fullWidth
              variant="contained"
              color="primary"
              onClick={() => handleDialogAction("AEP")}
              sx={{
                py: 1.5,
                borderRadius: 2,
                textTransform: "uppercase",
                fontWeight: 600,
                fontFamily: "Montserrat",
                bgcolor: "#00c1d4",
                color: "#ffffff",
                "&:hover": {
                  bgcolor: "#0097a7",
                  transform: "scale(1.05)",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)",
                },
                transition: "transform 200ms, box-shadow 200ms",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
              endIcon={<ArrowForward />}
            >
              AEP WORK FLOW
            </Button>
          )}
        </DialogContent>
      </Dialog>

      {/* Navbar Section */}
      <Navbar name={"DOC/QUAL EXPIRY TRACKER"} loadDate={docQualLastUpdate} />
      <Container
        maxWidth="xxl"
        sx={{
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#f5f5f5",
          paddingTop: 1,
        }}
      >
        {activeSection === "dashboard" && (
          <>
            {/* Filters Section for Dashboard */}
            <AppBar
              position="sticky"
              sx={{
                top: 0,
                zIndex: 10,
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                backdropFilter: "blur(10px)",
                boxShadow: 8,
              }}
            >
              <Toolbar>
                {isSmallScreen ? (
                  <>
                    {/* Menu Icon to Open Drawer */}
                    <IconButton
                      edge="start"
                      color="inherit"
                      aria-label="menu"
                      onClick={toggleDrawer(true)}
                    >
                      <MenuIcon />
                    </IconButton>
                    {/* Drawer for Small Screens */}
                    <Drawer
                      anchor="left"
                      open={openDrawer}
                      onClose={toggleDrawer(false)}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                          alignItems: "center",
                          padding: 1,
                        }}
                      >
                        <IconButton
                          onClick={toggleDrawer(false)}
                          color="inherit"
                        >
                          <CloseIcon />
                        </IconButton>
                      </Box>
                      <DocumentExpiryTrackerFilter
                        data={data}
                        statsToggle={statsToggle}
                        selectedCrewId={filters.crewId}
                        selectedDocumentType={filters.documentType}
                        selectedCrewType={filters.crewType}
                        selectedCrewStatus={filters.crewStatus}
                        selectedBase={filters.base}
                        selectedRank={filters.rank}
                        selectedFleet={filters.fleet}
                        onDocumentTypeChange={(value) =>
                          handleFilterChange("documentType", value)
                        }
                        onCrewTypeChange={(value) =>
                          handleFilterChange("crewType", value)
                        }
                        onCrewStatusChange={(value) =>
                          handleFilterChange("crewStatus", value)
                        }
                        onBaseChange={(value) =>
                          handleFilterChange("base", value)
                        }
                        onRankChange={(value) =>
                          handleFilterChange("rank", value)
                        }
                        onFleetChange={(value) =>
                          handleFilterChange("fleet", value)
                        }
                        handleToggleChange={handleToggleChange}
                        onCrewIdChange={handleCrewIdChange}
                        onSearchClick={handleSearchClick}
                        onResetFilters={handleResetFilters}
                      />
                    </Drawer>
                  </>
                ) : (
                  <DocumentExpiryTrackerFilter
                    data={data}
                    statsToggle={statsToggle}
                    selectedCrewId={filters.crewId}
                    selectedDocumentType={filters.documentType}
                    selectedCrewType={filters.crewType}
                    selectedCrewStatus={filters.crewStatus}
                    selectedBase={filters.base}
                    selectedRank={filters.rank}
                    selectedFleet={filters.fleet}
                    onDocumentTypeChange={(value) =>
                      handleFilterChange("documentType", value)
                    }
                    onCrewTypeChange={(value) =>
                      handleFilterChange("crewType", value)
                    }
                    onCrewStatusChange={(value) =>
                      handleFilterChange("crewStatus", value)
                    }
                    onBaseChange={(value) => handleFilterChange("base", value)}
                    onRankChange={(value) => handleFilterChange("rank", value)}
                    onFleetChange={(value) =>
                      handleFilterChange("fleet", value)
                    }
                    handleToggleChange={handleToggleChange}
                    onCrewIdChange={handleCrewIdChange}
                    onSearchClick={handleSearchClick}
                    onResetFilters={handleResetFilters}
                  />
                )}
              </Toolbar>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "end",
                  alignItems: "center",
                  marginBottom: 1,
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
                  {docQualLastUpdate ? docQualLastUpdate : "N/A"}
                </Typography>
              </Box>
            </AppBar>
            {/* Dashboard Content */}
            <Box
              sx={{
                flexGrow: 1,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Summary Card */}
              <Box
                sx={{
                  flexShrink: 0,
                  marginTop: 2,
                  background:
                    "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                }}
              >
                <DocumentExpirySummaryCard
                  statsToggle={statsToggle}
                  filteredData={filteredData}
                  status={status}
                />
              </Box>
              {/* Chart Section */}
              <Box
                sx={{
                  flexShrink: 0,
                  marginTop: 2,
                  marginBottom: 0.1,
                  background:
                    "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                  borderRadius: 2,
                }}
              >
                <DocumentExpiryChart
                  filteredData={filteredData}
                  status={status}
                  statsToggle={statsToggle}
                />
              </Box>
              {/* Scrollable Table */}
              {/* <Box
                sx={{
                  flexGrow: 1,
                  overflow: "auto", // Table becomes scrollable
                  marginTop: 2,
                  background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                  borderRadius: "8px",
                  boxShadow: 1,
                }}
              >
                <DocumentCrewListTable filteredData={filteredData} status={status} />
              </Box> */}
              <Box
                sx={{
                  flexGrow: 1,
                  overflow: "auto",
                  marginTop: 2,
                  background:
                    "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                  borderRadius: "8px",
                  boxShadow: 1,
                }}
              >
                <Suspense fallback={<div>Loading table...</div>}>
                  <DocumentCrewListTable
                    filteredData={filteredData}
                    status={status}
                  />
                </Suspense>
              </Box>
              <Box
                sx={{
                  flexGrow: 1,
                  overflow: "auto", // Table becomes scrollable
                  marginTop: 2,
                  background:
                    "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                  borderRadius: "8px",
                  boxShadow: 1,
                }}
              >
                <DocumentExpiryBifurcation data={data} status={status} />
              </Box>
            </Box>
          </>
        )}
        {/* AEP Table section */}
        {activeSection === "AEP" && (
          <>
            <Box
              sx={{
                flexGrow: 1,
                overflow: "auto", // Table becomes scrollable
                // marginTop: 2,
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                borderRadius: "8px",
                boxShadow: 1,
              }}
            >
              <DocumentAEPFilter
                data={aepData}
                status={aepStatus}
                setAepFilterData={setAepFilterData}
              />
              {/* LoadDate section */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "end",
                  alignItems: "center",
                  marginTop: 1,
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
                    marginRight: 4,
                    textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
                  }}
                >
                  {loadDate ? loadDate : "N/A"}
                </Typography>
              </Box>
              {/* Summary Card */}
              <Box
                sx={{
                  flexShrink: 0,
                  marginTop: 2,
                  background:
                    "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                }}
              >
                <AepExpirySummaryCard
                  filteredData={aepFilterData}
                  status={aepStatus}
                />
              </Box>
              <DocumentAEPTable
                filteredData={aepFilterData}
                status={aepStatus}
                adminDashboards={adminDashboards}
              />
              <DocumentPVCTable
                filteredData={aepFilterData}
                status={aepStatus}
                adminDashboards={adminDashboards}
              />
            </Box>
          </>
        )}
        {/* License Table section */}
        {activeSection === "Licensing" && (
          <>
            <Box
              sx={{
                flexGrow: 1,
                overflow: "auto", // Table becomes scrollable
                // marginTop: 2,
                background:
                  "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                borderRadius: "8px",
                boxShadow: 1,
              }}
            >
              <DocumentLicenseFilter
                data={licenseData}
                status={status}
                setLicenseFilterData={setLicenseFilterData}
              />
              {/* LoadDate section */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "end",
                  alignItems: "center",
                  marginTop: 1,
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
                    marginRight: 4,
                    textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
                  }}
                >
                  {loadDate ? loadDate : "N/A"}
                </Typography>
              </Box>
              {/* Summary Card */}
              <Box
                sx={{
                  flexShrink: 0,
                  marginTop: 2,
                  background:
                    "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
                }}
              >
                <LicenseExpirySummaryCard
                  filteredData={licenseFilterData}
                  status={status}
                />
              </Box>
              <DocumentLicenseTable
                filteredData={licenseFilterData}
                status={status}
                adminDashboards={adminDashboards}
              />
            </Box>
          </>
        )}
      </Container>
    </>
  );
};

export default DocumentExpiryTracker;
