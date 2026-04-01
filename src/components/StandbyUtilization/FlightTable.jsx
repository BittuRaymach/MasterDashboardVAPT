import styled from "@emotion/styled";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TableSortLabel,
} from "@mui/material";
import { Calendar, PlaneTakeoff } from "lucide-react";

// Enhanced Styled TableCell for vacancy columns
const VacancyTableCell = styled(TableCell)(() => ({
  backgroundColor: "#f8fafc",
  fontWeight: "bold",
  textAlign: "center",
  padding: "12px",
  minWidth: "70px",
  borderLeft: "2px solid #e2e8f0",
}));

// ********** FlightTable Component **********
const FlightTable = ({
  sortedFlightData,
  handleRowClick,
  sortConfig,
  handleSort,
}) => (
  <Card sx={{ boxShadow: 4, borderRadius: 3, mb: 3 }}>
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Calendar size={24} style={{ marginRight: 12, color: "#3b82f6" }} />
        <Typography variant="h6" fontWeight="bold" color="#1f2937">
          Flight with Vacant Complement
        </Typography>
        <Chip
          label={`${sortedFlightData.length} Flights`}
          size="small"
          sx={{
            ml: 2,
            backgroundColor: "#dbeafe",
            color: "#1e40af",
            fontWeight: "600",
          }}
        />
      </Box>
      <TableContainer
        component={Paper}
        sx={{
          boxShadow: 2,
          borderRadius: 2,
          maxWidth: "100%",
          overflowX: "auto",
          maxHeight: "500px",
          overflowY: "auto",
        }}
      >
        <Table sx={{ minWidth: "1200px" }}>
          <TableHead sx={{ backgroundColor: "#f8fafc" }}>
            <TableRow
              sx={{
                position: "sticky",
                top: 0,
                zIndex: 2,
                backgroundColor: "#f8fafc",
              }}
            >
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <TableSortLabel
                  active={sortConfig.key === "flightNumber"}
                  direction={
                    sortConfig.key === "flightNumber"
                      ? sortConfig.direction
                      : "asc"
                  }
                  onClick={() => handleSort("flightNumber")}
                  sx={{ fontWeight: "bold" }}
                >
                  Flight Number
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <TableSortLabel
                  active={sortConfig.key === "fleet"}
                  direction={
                    sortConfig.key === "fleet" ? sortConfig.direction : "asc"
                  }
                  onClick={() => handleSort("fleet")}
                  sx={{ fontWeight: "bold" }}
                >
                  Fleet
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <TableSortLabel
                  active={sortConfig.key === "date"}
                  direction={
                    sortConfig.key === "date" ? sortConfig.direction : "asc"
                  }
                  onClick={() => handleSort("date")}
                  sx={{ fontWeight: "bold" }}
                >
                  Date
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <TableSortLabel
                  active={sortConfig.key === "sector"}
                  direction={
                    sortConfig.key === "sector" ? sortConfig.direction : "asc"
                  }
                  onClick={() => handleSort("sector")}
                  sx={{ fontWeight: "bold" }}
                >
                  Sector
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <TableSortLabel
                  active={sortConfig.key === "tailNumber"}
                  direction={
                    sortConfig.key === "tailNumber"
                      ? sortConfig.direction
                      : "asc"
                  }
                  onClick={() => handleSort("tailNumber")}
                  sx={{ fontWeight: "bold" }}
                >
                  Tail Number
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <TableSortLabel
                  active={sortConfig.key === "startTime"}
                  direction={
                    sortConfig.key === "startTime"
                      ? sortConfig.direction
                      : "asc"
                  }
                  onClick={() => handleSort("startTime")}
                  sx={{ fontWeight: "bold" }}
                >
                  Start Time
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <TableSortLabel
                  active={sortConfig.key === "endTime"}
                  direction={
                    sortConfig.key === "endTime" ? sortConfig.direction : "asc"
                  }
                  onClick={() => handleSort("endTime")}
                  sx={{ fontWeight: "bold" }}
                >
                  End Time
                </TableSortLabel>
              </TableCell>
              <TableCell
                colSpan={4}
                align="center"
                sx={{
                  fontWeight: "bold",
                  backgroundColor: "#e2e8f0",
                  py: 2,
                }}
              >
                Vacancies
              </TableCell>
            </TableRow>
            <TableRow
              sx={{
                position: "sticky",
                top: "56px", // Adjust based on the height of the first row
                zIndex: 2,
                backgroundColor: "#f8fafc",
              }}
            >
              <TableCell colSpan={7}></TableCell>
              <VacancyTableCell>
                <TableSortLabel
                  active={sortConfig.key === "vacancies.CP"}
                  direction={
                    sortConfig.key === "vacancies.CP"
                      ? sortConfig.direction
                      : "asc"
                  }
                  onClick={() => handleSort("vacancies.CP")}
                  sx={{ fontWeight: "bold", color: "#3b82f6" }}
                >
                  CP
                </TableSortLabel>
              </VacancyTableCell>
              <VacancyTableCell>
                <TableSortLabel
                  active={sortConfig.key === "vacancies.FO"}
                  direction={
                    sortConfig.key === "vacancies.FO"
                      ? sortConfig.direction
                      : "asc"
                  }
                  onClick={() => handleSort("vacancies.FO")}
                  sx={{ fontWeight: "bold", color: "#10b981" }}
                >
                  FO
                </TableSortLabel>
              </VacancyTableCell>
              <VacancyTableCell>
                <TableSortLabel
                  active={sortConfig.key === "vacancies.CC"}
                  direction={
                    sortConfig.key === "vacancies.CC"
                      ? sortConfig.direction
                      : "asc"
                  }
                  onClick={() => handleSort("vacancies.CC")}
                  sx={{ fontWeight: "bold", color: "#f59e0b" }}
                >
                  CC
                </TableSortLabel>
              </VacancyTableCell>
              <VacancyTableCell>
                <TableSortLabel
                  active={sortConfig.key === "vacancies.SCC"}
                  direction={
                    sortConfig.key === "vacancies.SCC"
                      ? sortConfig.direction
                      : "asc"
                  }
                  onClick={() => handleSort("vacancies.SCC")}
                  sx={{ fontWeight: "bold", color: "#8b5cf6" }}
                >
                  SCC
                </TableSortLabel>
              </VacancyTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedFlightData.map((flight, index) => (
              <TableRow
                key={index}
                onClick={() => handleRowClick(flight)}
                sx={{
                  "&:hover": {
                    backgroundColor: "#f0f9ff",
                    cursor: "pointer",
                  },
                  "&:nth-of-type(even)": {
                    backgroundColor: "#fafafa",
                  },
                  transition: "all 0.2s ease",
                }}
              >
                <TableCell sx={{ py: 2 }}>
                  <Typography variant="body2" fontWeight="bold" color="primary">
                    {flight.flightNumber}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Chip
                    label={flight.fleet}
                    size="small"
                    variant="outlined"
                    sx={{
                      fontWeight: "600",
                      borderRadius: 2,
                    }}
                  />
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Typography variant="body2" fontWeight="500">
                    {flight.date}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Typography
                    variant="body2"
                    fontWeight="600"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    {flight.sector ? (
                      flight.sector
                    ) : (
                      <>
                        {flight.departure}
                        <PlaneTakeoff size={15} color="#e31837" />{" "}
                        {flight.arrival}
                      </>
                    )}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Typography variant="body2" fontWeight="bold" color="primary">
                    {flight.tailNumber}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Typography variant="body2" fontWeight="500">
                    {flight.startTime}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Typography variant="body2" fontWeight="500">
                    {flight.endTime}
                  </Typography>
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ backgroundColor: "#f0f9ff", py: 2 }}
                >
                  <Typography variant="body1" fontWeight="bold" color="#3b82f6">
                    {flight.vacancies.CP.toString().padStart(2, "0")}
                  </Typography>
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ backgroundColor: "#ecfdf5", py: 2 }}
                >
                  <Typography variant="body1" fontWeight="bold" color="#10b981">
                    {flight.vacancies.FO.toString().padStart(2, "0")}
                  </Typography>
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ backgroundColor: "#fff7ed", py: 2 }}
                >
                  <Typography variant="body1" fontWeight="bold" color="#f59e0b">
                    {flight.vacancies.CC.toString().padStart(2, "0")}
                  </Typography>
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ backgroundColor: "#f5f3ff", py: 2 }}
                >
                  <Typography variant="body1" fontWeight="bold" color="#8b5cf6">
                    {flight.vacancies.SCC.toString().padStart(2, "0")}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </CardContent>
  </Card>
);

export default FlightTable;
