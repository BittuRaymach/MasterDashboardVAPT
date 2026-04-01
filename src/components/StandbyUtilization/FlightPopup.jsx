import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
} from "@mui/material";
import { Plane, PlaneTakeoff, Users, X, Filter } from "lucide-react";
import { useState } from "react";

// ********** FlightPopup Component **********
const FlightPopup = ({
  popupOpen,
  handleClosePopup,
  selectedFlight,
  sampleCrewData,
  getRankColor,
  getCrewStatusColor,
  getSbyTypeColor,
}) => {
  const [selectedRankFilter, setSelectedRankFilter] = useState("All");
  
  // Get unique ranks for filter options
  const uniqueRanks = [...new Set(sampleCrewData.map(crew => crew.rank).filter(Boolean))];
  
  // Filter crew data based on selected rank
  const filteredCrewData = selectedRankFilter === "All" 
    ? sampleCrewData.filter(crew => crew.flightKey === selectedFlight?.flightKey)
    : sampleCrewData.filter(crew => 
        crew.flightKey === selectedFlight?.flightKey && crew.rank === selectedRankFilter
      );
  
  return (
    <Dialog
      open={popupOpen}
      onClose={handleClosePopup}
      maxWidth="xl"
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
          <Plane size={24} color="#3b82f6" />
          <Typography
            variant="h5"
            fontWeight="bold"
            color="#1f2937"
            sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}
          >
            Flight & Crew Availability
          </Typography>
        </Box>
        <IconButton
          onClick={handleClosePopup}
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
      <DialogContent sx={{ p: 2 }}>
        {selectedFlight && (
          <Grid container spacing={4}>
            {/* Flight Details */}
            <Grid size={{ xs: 12, md: 8 }}>
              <Card
                sx={{ height: "100%", boxShadow: 3, borderRadius: 15, mt: 1 }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <Plane size={20} color="#3b82f6" />
                    <Typography variant="h6" fontWeight="bold" color="#1f2937">
                      Flight Details
                    </Typography>
                  </Box>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 4 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        Flight Number:
                      </Typography>
                      <Typography variant="h6" fontWeight="bold" color="#3b82f6">
                        {selectedFlight.flightNumber}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        Fleet:
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        {selectedFlight.fleet}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        Date:
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        {selectedFlight.date}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        Sector:
                      </Typography>
                      <Typography
                        variant="h6"
                        fontWeight="bold"
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        {selectedFlight.departure}
                        <PlaneTakeoff size={18} color="#e31837" />
                        {selectedFlight.arrival}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        Start Time:
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        {selectedFlight.startTime}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 4 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        End Time:
                      </Typography>
                      <Typography variant="h6" fontWeight="bold">
                        {selectedFlight.endTime}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            {/* Position Vacancies */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                sx={{ height: "100%", boxShadow: 3, borderRadius: 15, mt: 1 }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 3,
                    }}
                  >
                    <Users size={20} color="#10b981" />
                    <Typography variant="h6" fontWeight="bold" color="#1f2937">
                      Position Vacancies
                    </Typography>
                  </Box>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 6 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                      >
                        Flight Deck
                      </Typography>
                      <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
                        <Box sx={{ textAlign: "center" }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            CP
                          </Typography>
                          <Box
                            sx={{
                              width: 50,
                              height: 50,
                              borderRadius: 2,
                              backgroundColor: "#dbeafe",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              border: "2px solid #3b82f6",
                            }}
                          >
                            <Typography
                              variant="h5"
                              fontWeight="bold"
                              color="#3b82f6"
                            >
                              {selectedFlight.vacancies.CP}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ textAlign: "center" }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            FO
                          </Typography>
                          <Box
                            sx={{
                              width: 50,
                              height: 50,
                              borderRadius: 2,
                              backgroundColor: "#d1fae5",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              border: "2px solid #10b981",
                            }}
                          >
                            <Typography
                              variant="h5"
                              fontWeight="bold"
                              color="#10b981"
                            >
                              {selectedFlight.vacancies.FO}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                      >
                        Cabin Crew
                      </Typography>
                      <Box sx={{ display: "flex", gap: 2 }}>
                        <Box sx={{ textAlign: "center" }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            SCC
                          </Typography>
                          <Box
                            sx={{
                              width: 50,
                              height: 50,
                              borderRadius: 2,
                              backgroundColor: "#ede9fe",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              border: "2px solid #8b5cf6",
                            }}
                          >
                            <Typography
                              variant="h5"
                              fontWeight="bold"
                              color="#8b5cf6"
                            >
                              {selectedFlight.vacancies.SCC}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ textAlign: "center" }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                          >
                            CC
                          </Typography>
                          <Box
                            sx={{
                              width: 50,
                              height: 50,
                              borderRadius: 2,
                              backgroundColor: "#fef3c7",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              border: "2px solid #f59e0b",
                            }}
                          >
                            <Typography
                              variant="h5"
                              fontWeight="bold"
                              color="#f59e0b"
                            >
                              {selectedFlight.vacancies.CC}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            {/* Available Crew Table */}
            <Grid size={{ xs: 12 }}>
              <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                <CardContent sx={{ p: 1 }}>
                  <Box 
                    sx={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center", 
                      mb: 3,
                      backgroundColor: "#eef2ff",
                      p: 2,
                      borderRadius: 2
                    }}
                  >
                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      sx={{ textShadow: "1px 1px 2px rgba(0,0,0,0.2)" }}
                      color="#1f2937"
                    >
                      Available Crew
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Chip
                        label={`${filteredCrewData.length} Crew Members`}
                        color="primary"
                        sx={{ 
                          fontWeight: "bold",
                          backgroundColor: "#3b82f6",
                          color: "white"
                        }}
                      />
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Filter size={18} color="#3b82f6" />
                        <FormControl size="small" sx={{ minWidth: 120 }}>
                          <InputLabel 
                            id="rank-filter-label"
                            sx={{ color: "#3b82f6", fontWeight: "bold" }}
                          >
                            Rank
                          </InputLabel>
                          <Select
                            labelId="rank-filter-label"
                            value={selectedRankFilter}
                            label="Rank"
                            onChange={(e) => setSelectedRankFilter(e.target.value)}
                            sx={{ 
                              borderRadius: 2,
                              "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#3b82f6",
                                borderWidth: 2
                              },
                              "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#3b82f6"
                              },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#3b82f6"
                              }
                            }}
                          >
                            <MenuItem value="All">All Ranks</MenuItem>
                            {uniqueRanks.map((rank) => (
                              <MenuItem key={rank} value={rank}>
                                {rank}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Box>
                    </Box>
                  </Box>
                  
                  {filteredCrewData.length === 0 ? (
                    <Alert 
                      severity="info" 
                      sx={{ 
                        borderRadius: 2, 
                        py: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Typography variant="body1" fontWeight="500">
                        No crew members available for this flight.
                      </Typography>
                    </Alert>
                  ) : (
                    <TableContainer sx={{ maxHeight: "400px", overflowY: "auto" }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow sx={{ backgroundColor: "#eef2ff" }}>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              ID
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              Name
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              Rank
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              Fleet
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              Crew Status
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              Duty Station
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              Standby Type
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              SBY Start Time
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold", py: 2, color: "#3b82f6" }}>
                              SBY End Time
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredCrewData.map((crew, index) => (
                            <TableRow
                              key={index}
                              sx={{
                                "&:hover": {
                                  backgroundColor: "#f0f9ff",
                                },
                              }}
                            >
                              <TableCell sx={{ py: 2 }}>
                                <Typography variant="body2" fontWeight="600">
                                  {crew.id}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Typography variant="body2" fontWeight="500">
                                  {crew.name}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Chip
                                  label={crew.rank}
                                  size="small"
                                  sx={{
                                    backgroundColor:
                                      getRankColor(crew.rank) + "20",
                                    color: getRankColor(crew.rank),
                                    fontWeight: "bold",
                                    borderRadius: 2,
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Typography variant="body2">
                                  {crew.fleet}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Chip
                                  label={crew.crewStatus}
                                  size="small"
                                  sx={{
                                    backgroundColor:
                                      getCrewStatusColor(crew.crewStatus) + "20",
                                    color: getCrewStatusColor(crew.crewStatus),
                                    fontWeight: "bold",
                                    borderRadius: 2,
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Typography variant="body2">
                                  {crew.base}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Chip
                                  label={crew.sbyCode}
                                  size="small"
                                  sx={{
                                    backgroundColor: getSbyTypeColor(
                                      crew.sbyCode
                                    ),
                                    color: "white",
                                    fontWeight: "bold",
                                    borderRadius: 2,
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Typography variant="body2" fontWeight="500">
                                  {crew.startTime}
                                </Typography>
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Typography variant="body2" fontWeight="500">
                                  {crew.endTime}
                                </Typography>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default FlightPopup;