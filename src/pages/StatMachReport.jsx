import { useState } from "react";
import { Box, Container, Grid, Typography } from "@mui/material";
import Navbar from "../components/Navbar";
import HeadCountSummary from "../components/ReportComponent/HeadCountSummary";
import FDDocQualExpiry from "../components/ReportComponent/FDDocQualExpiry";
import CCDocQualExpiry from "../components/ReportComponent/CCDocQualExpiry";
import BlankRosterDays from "../components/ReportComponent/BlankRosterDays";
import CrewRosterStatistics from "../components/ReportComponent/CrewRosterStatistics";
import CrewSchedule from "../components/ReportComponent/CrewSchedule";
import OperationalProductivity from "../components/ReportComponent/OperationalProductivity";
import DHReport from "../components/ReportComponent/DHReport";
import ReportsList from "../components/ReportComponent/ReportsList";
import PilotLogBook from "../components/ReportComponent/PilotLogBook";
import PayrollReport from "../components/ReportComponent/PayrollReport";
import { useAuth } from "../Context/AuthUtils";
import PlannedvsActual from "../components/ReportComponent/PlannedActual";
import SuspiciousDHReport from "../components/ReportComponent/Suspicious DHReport";
import PayrollReportIFS from "../components/ReportComponent/PayrollReportIFS";
import InternationalLayoverReport from "../components/ReportComponent/InternationalLayoverReport";
import FlightSchedule from "../components/ReportComponent/FlightSchedule";

const StatMachReport = () => {
  const [selectedReport, setSelectedReport] = useState(null);
  const { userEmail } = useAuth();

  const handleReportSelect = (reportValue) => {
    setSelectedReport(reportValue);
  };

  const renderReport = () => {
    switch (selectedReport) {
      case "PilotLogBook":
        return <PilotLogBook />;
      case "Payroll":
        return <PayrollReport />;
      case "Payroll(IFS)":
        return <PayrollReportIFS />;
      case "InternationalLayover":
        return <InternationalLayoverReport />;
      case "PlannedvsActual":
        return <PlannedvsActual />;
      case "HeadcountSummary":
        return <HeadCountSummary />;
      case "FDDocQualExpiry":
        return <FDDocQualExpiry />;
      case "CCDocQualExpiry":
        return <CCDocQualExpiry />;
      case "BlankRosterDays":
        return <BlankRosterDays />;
      case "CrewRosterStatistics":
        return <CrewRosterStatistics />;
      case "CrewSchedule":
        return <CrewSchedule />;
      case "FlightSchedule":
        return <FlightSchedule />;
      case "OperationalProductivity":
        return <OperationalProductivity />;
      case "DHReport":
        return <DHReport />;
      case "SuspiciousDH":
        return <SuspiciousDHReport />;
      default:
        return (
          <Box sx={{ textAlign: "center", mt: 4 }}>
            <Typography
              variant="h6"
              color="text.secondary"
              fontFamily="Montserrat"
            >
              Select a report from the list to view details
            </Typography>
          </Box>
        );
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        bgcolor: "#f5f5f5",
      }}
    >
      <Navbar name="StatMach Report" />
      <Container
        maxWidth="xxl"
        sx={{
          flex: 1,
          py: { xs: 2, md: 3 },
          px: { xs: 1, md: 3 },
          bgcolor: "white",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          borderRadius: 2,
        }}
      >
        <Grid container spacing={{ xs: 2, md: 3 }}>
          <Grid size={{ xs: 12, md: 3 }}>
            <ReportsList
              onHandleReportSelect={handleReportSelect}
              selectedReport={selectedReport}
              userEmail={userEmail}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 9 }}>{renderReport()}</Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default StatMachReport;
