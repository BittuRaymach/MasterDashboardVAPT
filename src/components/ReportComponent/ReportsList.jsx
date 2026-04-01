import {
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
} from "@mui/material";
// import BadgeIcon from "@mui/icons-material/Badge";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import { Scale, TicketsPlane } from "lucide-react";
import SpeedIcon from "@mui/icons-material/Speed";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
// import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
// import EventBusyIcon from "@mui/icons-material/EventBusy";
// import AssessmentIcon from "@mui/icons-material/Assessment";

const payrollAccessUser = [
  "bittu.kumar@raymach.in",
  "ankit.shukla@raymach.in",
  "vijay.sharma@raymach.in",
  "bittu.kumar@partners.airindiaexpress.com",
  "ankit.shukla2@partners.airindiaexpress.com",
  "vijay.sharma@partners.airindiaexpress.com",
  "c_shivam.chhetri@partners.airindiaexpress.com",
  "vinay.kancheti@partners.airindiaexpress.com",
  "kg.shekar@airindiaexpress.com",
  "malathikl@airindiaexpress.com",
  "richa.dadhich@airindiaexpress.com",
  "vidushi.singh@airindiaexpress.com",
];

const reports = [
  { name: "Pilot Log Book", icon: <AssignmentIcon />, value: "PilotLogBook" },
  {
    name: "Payroll (Flight Deck)",
    icon: <CurrencyRupeeIcon />,
    value: "Payroll",
  },
  {
    name: "International Layover",
    icon: <TicketsPlane />,
    value: "InternationalLayover",
  },
  // { name: "Payroll (IFS)", icon: <CurrencyRupeeIcon />, value: "Payroll(IFS)" },
  { name: "Planned vs Actual", icon: <Scale />, value: "PlannedvsActual" },
  { name: "Suspicious DH Report", icon: <SpeedIcon />, value: "SuspiciousDH" },
  { name: "Crew Schedule", icon: <CalendarMonthIcon />, value: "CrewSchedule" },
  { name: "Flight Schedule", icon: <CalendarMonthIcon />, value: "FlightSchedule" },
  // { name: "Head Count Summary", icon: <PeopleAltIcon />, value: "HeadcountSummary" },
  // { name: "Flight Deck Doc/Qual Expiry", icon: <AssignmentIcon />, value: "FDDocQualExpiry" },
  // { name: "Cabin Crew Doc/Qual Expiry", icon: <BadgeIcon />, value: "CCDocQualExpiry" },
  // { name: "Blank Roster Days", icon: <EventBusyIcon />, value: "BlankRosterDays" },
  // { name: "Crew Roster Statistics", icon: <AssessmentIcon />, value: "CrewRosterStatistics" },
  // { name: "Operational Productivity", icon: <SpeedIcon />, value: "OperationalProductivity" },
  // { name: "DH Report", icon: <SpeedIcon />, value: "DHReport" },
];

const ReportsList = ({ onHandleReportSelect, selectedReport, userEmail }) => {
  // Normalize emails to lowercase to avoid case-sensitivity issues
  const normalizedUserEmail = userEmail ? userEmail.toLowerCase() : "";
  const hasPayrollAccess =
    normalizedUserEmail &&
    payrollAccessUser
      .map((email) => email.toLowerCase())
      .includes(normalizedUserEmail);

  return (
    <Paper
      sx={{
        height: "100%",
        boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
        borderRadius: 2,
        overflow: "hidden",
        border: "1px solid #f85a3e",
      }}
    >
      <Box sx={{ bgcolor: "#f85a3e", p: 2 }}>
        <Typography
          variant="h6"
          sx={{
            color: "white",
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 600,
            letterSpacing: 0.5,
          }}
        >
          StatMach Reports
        </Typography>
      </Box>
      <List
        component="nav"
        sx={{
          p: 0,
          "& .MuiListItem-root": { borderBottom: "1px solid #f85a3e" },
        }}
      >
        {reports
          .filter((report) => report.value !== "Payroll" || hasPayrollAccess)
          .map((report) => (
            <ListItem key={report.name} disablePadding>
              <ListItemButton
                selected={selectedReport === report.value}
                onClick={() => onHandleReportSelect(report.value)}
                sx={{
                  py: 1.5,
                  px: 2,
                  transition: "all 0.3s ease",
                  "&.Mui-selected": {
                    bgcolor: "#009688",
                    color: "white",
                    "&:hover": { bgcolor: "#00796b" },
                    "& .MuiListItemIcon-root": { color: "white" },
                  },
                  "&:hover": { bgcolor: "rgba(0, 150, 136, 0.08)" },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 36,
                    color:
                      selectedReport === report.value ? "white" : "#0288d1",
                  }}
                >
                  {report.icon}
                </ListItemIcon>
                <ListItemText
                  primary={report.name}
                  primaryTypographyProps={{
                    fontFamily: "Montserrat, sans-serif",
                    fontWeight: 500,
                    fontSize: "0.9rem",
                    letterSpacing: 0.2,
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
      </List>
    </Paper>
  );
};

export default ReportsList;