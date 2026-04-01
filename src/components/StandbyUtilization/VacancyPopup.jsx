import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
} from "@mui/material";
import { BarChart3, PlaneTakeoff, X } from "lucide-react";

// ********** VacancyPopup Component **********
const VacancyPopup = ({
  vacancyPopupOpen,
  setVacancyPopupOpen,
  selectedRank,
  flightData,
}) => (
  <Dialog
    open={vacancyPopupOpen}
    onClose={() => setVacancyPopupOpen(false)}
    maxWidth="md"
    fullWidth
    PaperProps={{
      sx: {
        borderRadius: 3,
        boxShadow: 8,
      },
    }}
  >
    <DialogTitle
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#f8fafc",
        borderBottom: "2px solid #e2e8f0",
        py: 3,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <BarChart3 size={24} color="#6366f1" />
        <Typography variant="h5" fontWeight="bold" color="#1f2937">
          {selectedRank} Vacancy Details
        </Typography>
      </Box>
      <IconButton
        onClick={() => setVacancyPopupOpen(false)}
        size="large"
        sx={{
          "&:hover": {
            backgroundColor: "#fee2e2",
            color: "#dc2626",
          },
        }}
      >
        <X size={24} />
      </IconButton>
    </DialogTitle>
    <DialogContent sx={{ p: 4 }}>
      <TableContainer component={Paper} sx={{ boxShadow: 2, borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f8fafc" }}>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                Flight Number
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>Date</TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>Sector</TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                Tail Number
              </TableCell>
              {/* Only show the selectedRank column */}
              <TableCell 
                sx={{ 
                  fontWeight: "bold", 
                  py: 2,
                  color: "#6366f1",
                  backgroundColor: "#eef2ff"
                }}
              >
                {selectedRank}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {flightData
              .filter((flight) => flight.vacancies[selectedRank] > 0)
              .map((flight, index) => (
                <TableRow
                  key={index}
                  sx={{
                    "&:hover": {
                      backgroundColor: "#f0f9ff",
                    },
                    "&:nth-of-type(even)": {
                      backgroundColor: "#fafafa",
                    },
                    transition: "all 0.2s ease",
                  }}
                >
                  <TableCell sx={{ py: 2 }}>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color="primary"
                    >
                      {flight.flightNumber}
                    </Typography>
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
                      {flight.departure}{" "}
                      <PlaneTakeoff size={15} color="#e31837" />{" "}
                      {flight.arrival}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 2 }}>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color="primary"
                    >
                      {flight.tailNumber}
                    </Typography>
                  </TableCell>
                  {/* Only show the selectedRank value */}
                  <TableCell 
                    sx={{ 
                      py: 2,
                      color: "#6366f1",
                      backgroundColor: "#eef2ff"
                    }}
                  >
                    <Typography variant="body1" fontWeight="bold">
                      {flight.vacancies[selectedRank]}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
    </DialogContent>
  </Dialog>
);

export default VacancyPopup;