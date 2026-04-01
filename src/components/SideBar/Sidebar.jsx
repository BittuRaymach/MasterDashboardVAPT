import {
  Box,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import GroupIcon from '@mui/icons-material/Group';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import DescriptionIcon from '@mui/icons-material/Description';
import GridViewIcon from '@mui/icons-material/GridView';
import ListAltIcon from '@mui/icons-material/ListAlt';
import EngineeringIcon from '@mui/icons-material/Engineering';
import BusinessIcon from '@mui/icons-material/Business';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import logo from '../../assets/air-india-express-logo-for-pdf.png';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useCallback, useRef } from 'react';
import { fetchGetUserAccess } from '../../app/features/UserAccess/getUserAccessSlice';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import ModelTrainingIcon from '@mui/icons-material/ModelTraining';
import SpatialTrackingIcon from '@mui/icons-material/SpatialTracking';
import { NotebookText } from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const lastFetchedEmail = useRef(null);

  const { email } = useSelector((state) => state.auth);

  // Memoized selector to prevent unnecessary re-renders
  const userAccessData = useSelector((state) => state.getUserAccess.data);

  // Fetch user access data with debounce
  const fetchUserAccess = useCallback(() => {
    if (email && email !== lastFetchedEmail.current) {
      lastFetchedEmail.current = email;
      dispatch(fetchGetUserAccess(email));
    }
  }, [dispatch, email]);

  // Fetch data every 30 minutes
  useEffect(() => {
    if (!email) return;

    fetchUserAccess();
    const intervalId = setInterval(fetchUserAccess, 1800000); // 30 minutes

    return () => clearInterval(intervalId);
  }, [fetchUserAccess, email]);

  // Determine button visibility
  const viewerDashboards =
    Array.isArray(userAccessData) && userAccessData[0]?.viewer_dashboards
      ? userAccessData[0].viewer_dashboards.split(',').map((item) => item.trim())
      : [];

  const buttonData = [
    { name: 'Home', path: '/home', icon: <DashboardIcon />, key: 'Home' },
    {
      name: 'FD Gross Head Count',
      path: '/fd-head-gross-count',
      icon: <GroupIcon />,
      key: 'FD',
    },
    {
      name: 'CC Gross Head Count',
      path: '/cc-head-gross-count',
      icon: <PeopleIcon />,
      key: 'CC',
    },
    {
      name: 'Trainer Utilization',
      path: '/trainer-utilization',
      icon: <EngineeringIcon />,
      key: 'Trainer',
    },
    {
      name: 'Non Availability NOAV',
      path: '/non-availability-noav',
      icon: <EventBusyIcon />,
      key: 'NOAV',
    },
    {
      name: 'Doc/Qual Expiry Tracker',
      path: '/doc-Qual-Expiry-Tracker',
      icon: <DescriptionIcon />,
      key: 'Expiry',
    },
    {
      name: 'Crew Utilization',
      path: '/crew-utilization',
      icon: <GridViewIcon />,
      key: 'CrewUtilization',
    },
    {
      name: 'Leave Balance Tracker',
      path: '/leave-balance-tracker',
      icon: <ListAltIcon />,
      key: 'Leave',
    },
    {
      name: 'Operational Statistics',
      path: '/operational-statistics',
      icon: <TrendingUpIcon />,
      key: 'OperationalProductivity',
    },
    {
      name: 'Actual Crew Hours',
      path: '/actual-crew-hours',
      icon: <BusinessIcon />,
      key: 'ActualHour',
    },
    {
      name: 'Inefficiency Cost',
      path: '/inefficiency',
      icon: <MoneyOffIcon />,
      key: 'Inefficiency',
    },
    {
      name: 'Overtime Cost',
      path: '/overtimeCost',
      icon: <MoneyOffIcon />,
      key: 'Overtime',
    },
    {
      name: 'Active Alerts',
      path: '/activeAlerts',
      icon: <NotificationsActiveIcon />,
      key: 'ActiveAlerts',
    },
    {
      name: 'Task Tracker',
      path: '/task-tracker',
      icon: <SpatialTrackingIcon />,
      key: 'TaskTracker',
    },
    {
      name: 'Standby Utilization',
      path: '/standby-utilization',
      icon: <PowerSettingsNewIcon />,
      key: 'StandbyUtilization',
    },
    {
      name: 'Trainer Feedback',
      path: '/trainer-feedback',
      icon: <ModelTrainingIcon />,
      key: 'TrainerFeedback',
    },
    {
      name: 'Sim Utilization',
      path: '/sim-utilization',
      icon: <ModelTrainingIcon />,
      key: 'SimUtilization',
    },
    {
      name: 'Roster Analysis',
      path: '/roster-analysis',
      icon: <NotebookText />,
      key: 'RosterAnalysis',
    },
    {
      name: 'Roster Stability',
      path: '/roster-stability',
      icon: <NotebookText />,
      key: 'RosterStability',
    },
    {
      name: 'CAT Ops Monitor',
      path: '/cat-ops-monitor',
      icon: <NotebookText />,
      key: 'FlightSpecialQuals',
    },
    {
      name: 'Special Quals Tracker',
      path: '/special-quals-tracker',
      icon: <NotebookText />,
      key: 'SpecialQualsTracker',
    },
    {
      name: 'StatMach Reports',
      path: '/statmach-report',
      icon: <DescriptionIcon />,
      key: 'Reports',
    },
    {
      name: 'Data Request',
      path: '/dataRequest',
      icon: <ListAltIcon />,
      key: 'DataRequest',
    },
    {
      name: 'CrewMach Training Tracker',
      path: 'https://crewmach.airindiaexpress.com',
      icon: <GridViewIcon />,
      key: 'CrewMach',
    },
  ];

  // Filter buttons based on access
  const filteredButtonData = buttonData.filter((button) => viewerDashboards.includes(button.key));

  return (
    <Drawer
      anchor="left"
      open={isOpen}
      onClose={toggleSidebar}
      PaperProps={{
        sx: {
          width: 250,
          backgroundColor: '#f0f4f8',
          borderRadius: '0 10px 10px 0',
          transition: 'all 0.3s ease-in-out',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 1.3,
          backgroundColor: '#c71b27ff',
          color: '#fff',
          textAlign: 'center',
        }}
      >
        <Box sx={{ fontWeight: 'bold', fontSize: 20, fontFamily: 'Montserrat' }}>
          Flight Ops Dashboard
        </Box>
      </Box>

      {/* Scrollable Middle Section */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        <List sx={{ flexGrow: 1, py: 0.5 }}>
          {' '}
          {/* Reduced padding */}
          {filteredButtonData.map((button, index) => (
            <ListItem
              key={index}
              disablePadding
              sx={{
                mb: 0.2, // Reduced margin
                animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s forwards`,
                opacity: 0,
              }}
            >
              <ListItemButton
                component={button.path.startsWith('http') ? 'a' : Link}
                href={button.path.startsWith('http') ? button.path : undefined}
                to={button.path.startsWith('http') ? undefined : button.path}
                sx={{
                  backgroundColor: location.pathname === button.path ? '#c71b27ff' : 'transparent',
                  color: location.pathname === button.path ? '#fff' : '#000',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    backgroundColor: '#c71b27ff',
                    color: '#fff',
                    transform: 'translateY(3px)', // Reduced translation
                  },
                  '&:active': {
                    backgroundColor: '#c71b27ff',
                  },
                  borderRadius: '0 10px 10px 0',
                  py: 0.8, // Reduced padding
                }}
                onClick={toggleSidebar}
              >
                <ListItemIcon
                  sx={{
                    color: location.pathname === button.path ? '#fff' : '#000',
                    transition: 'color 0.2s ease-in-out',
                    minWidth: 40, // Reduced icon width
                  }}
                >
                  {button.icon}
                </ListItemIcon>
                <ListItemText
                  primary={button.name}
                  sx={{
                    fontFamily: 'Montserrat',
                    '& .MuiTypography-root': {
                      fontSize: '0.9rem', // Reduced font size
                      transition: 'color 0.2s ease-in-out',
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* Footer */}
      <Box sx={{ p: 0.2, textAlign: 'center' }}>
        <Divider sx={{ mb: 0.6 }} />
        <Box
          component="img"
          src={logo}
          alt="Air India Express"
          sx={{
            width: '120px',
            height: '50px',
            transition: 'transform 0.2s ease-in-out',
            '&:hover': {
              transform: 'scale(1.05)',
            },
          }}
        />
      </Box>

      {/* Global styles for animations */}
      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateX(-10px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>
    </Drawer>
  );
};

export default Sidebar;
