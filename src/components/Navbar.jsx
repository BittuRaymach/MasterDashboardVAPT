import {
  Box,
  IconButton,
  Typography,
  Badge,
  Fade,
  Alert,
  Slide,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import ProfileDropdown from "./ProfileDropdown";
import { useEffect, useState } from "react";
import Sidebar from "./SideBar/Sidebar";
import MenuIcon from "@mui/icons-material/Menu";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthUtils";

const Navbar = ({ name, loadDate }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [slideIn, setSlideIn] = useState(false);

  const navigate = useNavigate();
  const { userAccessData, requestedData } = useAuth() ?? {};

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  useEffect(() => {
    const timer = setTimeout(() => setSlideIn(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const isActiveSuperAdmin = userAccessData?.[0]?.is_superadmin === true;

  // Calculate pending requests count
  const pendingCount = Array.isArray(requestedData?.RequestList)
    ? requestedData.RequestList.filter((r) => r?.Status === "Pending").length
    : 0;

  const handleOnCLickNotification = () => {
    navigate("/dataRequest");
  };

  // Function to check if data is stale (older than 3 hours)
  const isDataStale = (loadDate) => {
    if (!loadDate) return false;
    const loadDateTime = new Date(loadDate).getTime();
    const currentTime = new Date().getTime();
    const threeHoursInMs = 3 * 60 * 60 * 1000; // 3 hours in milliseconds
    return currentTime - loadDateTime > threeHoursInMs;
  };

  const dataStale = isDataStale(loadDate);

  return (
    <>
      {/* Sidebar independent from the header slide */}
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Animated Header (single child inside Slide) */}
      <Slide
        in={slideIn}
        direction="down"
        timeout={1000}
        mountOnEnter
        unmountOnExit
      >
        <div>
          <Box
            sx={{
              width: "100%",
              background:
                "linear-gradient(to right, #c71b27ff, #EF4444, #c71b27ff)",
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
              py: { xs: 1, sm: 0 },
            }}
          >
            {/* Menu Icon */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                ml: { xs: 1, sm: 2 },
                flexShrink: 0,
              }}
            >
              <IconButton
                onClick={toggleSidebar}
                sx={{ color: "#FFFFFF", fontSize: "2rem" }}
                aria-label="open sidebar"
              >
                <MenuIcon fontSize="inherit" />
              </IconButton>
            </Box>

            {/* Page Title */}
            <Typography
              variant="h5"
              component="h1"
              noWrap
              sx={{
                flex: 1,
                textAlign: "center",
                fontWeight: 700,
                color: "#fff",
                fontFamily: "Montserrat, sans-serif",
                fontSize: {
                  xs: "1.1rem",
                  sm: "1.35rem",
                  md: "1.6rem",
                  lg: "1.8rem",
                },
                letterSpacing: { xs: "0.4px", md: "0.8px" },
              }}
            >
              {name}
            </Typography>

            {/* Profile Dropdown and Notification */}
            <Box
              sx={{
                alignSelf: { xs: "center", sm: "center" },
                display: "flex",
                alignItems: "center",
                gap: 2,
                mr: { xs: 0, sm: 2 },
                flexShrink: 0,
              }}
            >
              {isActiveSuperAdmin && pendingCount > 0 && (
                <Badge
                  badgeContent={pendingCount}
                  color="primary"
                  sx={{
                    cursor: "pointer",
                    transition: "transform 0.2s",
                    "&:hover": {
                      transform: "scale(1.2)",
                    },
                  }}
                  onClick={handleOnCLickNotification}
                >
                  <NotificationsIcon
                    sx={{ color: "#FFFFFF", fontSize: "2rem" }}
                  />
                </Badge>
              )}

              <ProfileDropdown showUserName={true} />
            </Box>
          </Box>
        </div>
      </Slide>

      {/* Stale Data Warning (kept outside Slide to avoid unmounting with header) */}
      {dataStale && (
        <Fade in={dataStale} timeout={1000}>
          <Alert
            severity="warning"
            sx={{
              fontFamily: "Montserrat",
              backgroundColor: "#FFF3CD",
              color: "#463502ff",
              borderRadius: "8px",
              padding: "5px 60px",
              textAlign: "center",
              fontSize: "0.9rem",
              fontWeight: 500,
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
              margin: "8px auto",
              width: { xs: "95%", sm: "80%", md: "70%" },
              maxWidth: "1200px",
              animation: "pulse 2s infinite",
              "@keyframes pulse": {
                "0%": { opacity: 0.8 },
                "50%": { opacity: 1 },
                "100%": { opacity: 0.8 },
              },
            }}
          >
            The data shown was last updated more than 3 hours ago due to
            unforeseen circumstances. Please check back later for live data.
          </Alert>
        </Fade>
      )}
    </>
  );
};

export default Navbar;
