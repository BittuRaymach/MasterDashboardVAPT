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
} from '@mui/material';
import { Plane, PlaneTakeoff, Users, X, Filter } from 'lucide-react';
import { useState, useMemo } from 'react';

// Function to extract qualifications
const getQualifications = (qualificationString) => {
  if (
    !qualificationString ||
    qualificationString.trim() === '-' ||
    qualificationString.trim() === ' - '
  )
    return [];
  return qualificationString.split(',').map((q) => q.trim());
};

const FlightPopup = ({
  popupOpen,
  handleClosePopup,
  selectedFlight,
  sampleCrewData,
  getRankColor,
  getCrewStatusColor,
  getSbyTypeColor,
}) => {
  const [selectedRankFilter, setSelectedRankFilter] = useState('All');
  // Memoize unique ranks to prevent unnecessary recalculations
  const uniqueRanks = useMemo(() => {
    if (!sampleCrewData || !Array.isArray(sampleCrewData)) return [];
    return [...new Set(sampleCrewData.map((crew) => crew.rank).filter(Boolean))];
  }, [sampleCrewData]);

  // Memoize filtered crew data
  const filteredCrewData = useMemo(() => {
    if (!selectedFlight || !sampleCrewData || !Array.isArray(sampleCrewData)) return [];

    const flightCrew = sampleCrewData.filter((crew) => crew.flightKey === selectedFlight.flightKey);
    if (selectedRankFilter === 'All') {
      return flightCrew;
    }
    return flightCrew.filter((crew) => crew.rank === selectedRankFilter);
  }, [sampleCrewData, selectedFlight, selectedRankFilter]);

  // Memoize qualification checks
  const qualificationChecks = useMemo(() => {
    if (!selectedFlight) {
      return {
        isPICQualified: true,
        isCoPilotQualified: true,
        isSafetyQualified: true,
      };
    }

    const isCATFlight = selectedFlight.CATWindow === 1;

    if (!isCATFlight) {
      return {
        isPICQualified: true,
        isCoPilotQualified: true,
        isSafetyQualified: true,
      };
    }

    const picQualifications = getQualifications(selectedFlight.PICQualification);
    const copilotQualifications = getQualifications(selectedFlight.CoPilotQualification);
    const safetyQualifications = getQualifications(selectedFlight.SafetyQualification);

    return {
      isPICQualified:
        picQualifications.includes('CAT III') || picQualifications.includes('CAT SIM'),
      isCoPilotQualified:
        copilotQualifications.includes('CAT III') || copilotQualifications.includes('CAT SIM'),
      isSafetyQualified: safetyQualifications.length > 0,
    };
  }, [selectedFlight]);

  const { isPICQualified, isCoPilotQualified, isSafetyQualified } = qualificationChecks;

  // Check if Safety column should be hidden
  const shouldHideSafetyColumn = useMemo(() => {
    if (!selectedFlight) return false;

    const safetyEmpty =
      !selectedFlight.Safety ||
      selectedFlight.Safety.trim() === '-' ||
      selectedFlight.Safety.trim() === ' - ';

    const safetyQualificationEmpty =
      !selectedFlight.SafetyQualification ||
      selectedFlight.SafetyQualification.trim() === '-' ||
      selectedFlight.SafetyQualification.trim() === ' - ';

    return safetyEmpty && safetyQualificationEmpty;
  }, [selectedFlight]);

  // Early return if popup is not open to prevent unnecessary rendering
  if (!popupOpen) return null;

  return (
    <Dialog
      open={popupOpen}
      onClose={handleClosePopup}
      maxWidth="xl"
      fullWidth
      // Remove all transitions for maximum performance
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: 8,
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#f8fafc',
          borderBottom: '2px solid #e2e8f0',
          py: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Plane size={24} color="#3b82f6" />
          <Typography variant="h5" fontWeight="bold" fontFamily="Montserrat" color="#1f2937">
            Flight & Crew Availability
          </Typography>
        </Box>
        <IconButton
          onClick={handleClosePopup}
          size="large"
          sx={{
            '&:hover': {
              backgroundColor: '#fee2e2',
              color: '#dc2626',
            },
          }}
        >
          <X size={24} />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2 }}>
        {selectedFlight && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%', boxShadow: 3, borderRadius: 5, mt: 1 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                    <Plane size={20} color="#3b82f6" />
                    <Typography
                      variant="h7"
                      fontWeight="bold"
                      fontFamily="Montserrat"
                      alignContent="center"
                      color="#1f2937"
                    >
                      Flight Details
                      {selectedFlight.CATWindow === 1 && (
                        <Chip
                          label="CAT"
                          size="small"
                          sx={{
                            ml: 2,
                            backgroundColor: '#fee8dbff',
                            color: '#af1e1eff',
                            fontWeight: '600',
                            fontSize: '0.7rem',
                            height: '24px',
                            fontFamily: 'Montserrat',
                            alignItems: 'center',
                            animation: 'pulse 1s infinite'
                          }}
                        />
                      )}
                      {/* {selectedFlight.TrainingFlight === 1 && (
                        <Chip
                          label="TRG"
                          size="small"
                          sx={{
                            ml: 2,
                            backgroundColor: '#fee8dbff',
                            color: '#af1e1eff',
                            fontWeight: '600',
                            fontSize: '0.7rem',
                            height: '24px',
                            fontFamily: 'Montserrat',
                            alignItems: 'center',
                          }}
                        />
                      )} */}
                    </Typography>
                  </Box>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 3 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontFamily="Montserrat"
                        sx={{ mb: 1 }}
                      >
                        Flight Number:
                      </Typography>
                      <Typography
                        variant="h7"
                        fontWeight="bold"
                        fontFamily="Montserrat"
                        color="#3b82f6"
                      >
                        {selectedFlight.FlightNo}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 3 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontFamily="Montserrat"
                        sx={{ mb: 1 }}
                      >
                        Sector:
                      </Typography>
                      <Typography
                        variant="h7"
                        fontWeight="bold"
                        fontFamily="Montserrat"
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        {selectedFlight.DepartureIATA}
                        <PlaneTakeoff size={18} color="#e31837" />
                        {selectedFlight.ArrivalIATA}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 3 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontFamily="Montserrat"
                        sx={{ mb: 1 }}
                      >
                        Fleet:
                      </Typography>
                      <Typography variant="h7" fontWeight="bold" fontFamily="Montserrat">
                        {selectedFlight.Fleet}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 3 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontFamily="Montserrat"
                        sx={{ mb: 1 }}
                      >
                        Date:
                      </Typography>
                      <Typography variant="h7" fontWeight="bold" fontFamily="Montserrat">
                        {selectedFlight.date}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 3 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontFamily="Montserrat"
                        sx={{ mb: 1 }}
                      >
                        Start Time:
                      </Typography>
                      <Typography variant="h7" fontWeight="bold" fontFamily="Montserrat">
                        {selectedFlight.startTime}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 3 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontFamily="Montserrat"
                        sx={{ mb: 1 }}
                      >
                        End Time:
                      </Typography>
                      <Typography variant="h7" fontWeight="bold" fontFamily="Montserrat">
                        {selectedFlight.endTime}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 3 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontFamily="Montserrat"
                        sx={{ mb: 1 }}
                      >
                        TakeOff Airfield:
                      </Typography>
                      <Typography
                        variant="h7"
                        fontWeight="bold"
                        fontFamily="Montserrat"
                        color="#10b981"
                      >
                        {selectedFlight.TakeOffAirfield}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 3 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontFamily="Montserrat"
                        sx={{ mb: 1 }}
                      >
                        Landing Airfield:
                      </Typography>
                      <Typography
                        variant="h7"
                        fontWeight="bold"
                        fontFamily="Montserrat"
                        color="#10b981"
                      >
                        {selectedFlight.LandingAirfield}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            <Grid
              size={{ xs: 12, md: 6 }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Card sx={{ height: '100%', boxShadow: 3, borderRadius: 5, mt: 1, width: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Users size={20} color="#10b981" />
                    <Typography variant="h7" fontWeight="bold" color="#1f2937">
                      Crew Details
                    </Typography>
                  </Box>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell
                            sx={{
                              fontWeight: 'bold',
                              py: 1,
                              color: '#1f2937',
                              borderBottom: '2px solid #e5e7eb',
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              PIC
                              {selectedFlight.Trainee === 'PIC' && (
                                <Chip
                                  label="TRG"
                                  size="small"
                                  sx={{
                                    ml: 1,
                                    backgroundColor: '#fee8dbff',
                                    color: '#af1e1eff',
                                    fontWeight: '600',
                                    fontSize: '0.7rem',
                                    height: '20px',
                                    fontFamily: 'Montserrat',
                                    alignItems: 'center',
                                    animation: 'pulse 1s infinite'
                                  }}
                                />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell
                            sx={{
                              fontWeight: 'bold',
                              py: 1,
                              color: '#1f2937',
                              borderBottom: '2px solid #e5e7eb',
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              Co-Pilot
                              {selectedFlight.Trainee === 'Co-Pilot' && (
                                <Chip
                                  label="TRG"
                                  size="small"
                                  sx={{
                                    ml: 1,
                                    backgroundColor: '#fee8dbff',
                                    color: '#af1e1eff',
                                    fontWeight: '600',
                                    fontSize: '0.7rem',
                                    height: '20px',
                                    fontFamily: 'Montserrat',
                                    alignItems: 'center',
                                    animation: 'pulse 1s infinite'
                                  }}
                                />
                              )}
                            </Box>
                          </TableCell>
                          {!shouldHideSafetyColumn && (
                            <TableCell
                              sx={{
                                fontWeight: 'bold',
                                py: 1,
                                color: '#1f2937',
                                borderBottom: '2px solid #e5e7eb',
                              }}
                            >
                              Safety
                            </TableCell>
                          )}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell sx={{ py: 2 }}>
                            <Typography
                              variant="body"
                              fontWeight="bold"
                              color={
                                selectedFlight.CATWindow === 1 && !isPICQualified
                                  ? '#ef4444'
                                  : '#3b82f6'
                              }
                            >
                              {selectedFlight.PIC}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ py: 2 }}>
                            <Typography
                              variant="body"
                              fontWeight="bold"
                              color={
                                selectedFlight.CATWindow === 1 && !isCoPilotQualified
                                  ? '#ef4444'
                                  : '#3b82f6'
                              }
                            >
                              {selectedFlight.CoPilot}
                            </Typography>
                          </TableCell>
                          {!shouldHideSafetyColumn && (
                            <TableCell sx={{ py: 2 }}>
                              <Typography
                                variant="body"
                                fontWeight="bold"
                                color={
                                  selectedFlight.CATWindow === 1 && !isSafetyQualified
                                    ? '#ef4444'
                                    : '#3b82f6'
                                }
                              >
                                {selectedFlight.Safety}
                              </Typography>
                            </TableCell>
                          )}
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ py: 2 }}>
                            <Box
                              sx={{
                                borderRadius: 2,
                                backgroundColor:
                                  selectedFlight.CATWindow === 1 && !isPICQualified
                                    ? '#fee2e2'
                                    : '#d1fae5',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: `2px solid ${
                                  selectedFlight.CATWindow === 1 && !isPICQualified
                                    ? '#ef4444'
                                    : '#10b981'
                                }`,
                                py: 0.2,
                              }}
                            >
                              <Typography
                                variant="body"
                                fontWeight="bold"
                                color={
                                  selectedFlight.CATWindow === 1 && !isPICQualified
                                    ? '#ef4444'
                                    : '#10b981'
                                }
                              >
                                {selectedFlight.PICQualification}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ py: 2 }}>
                            <Box
                              sx={{
                                borderRadius: 2,
                                backgroundColor:
                                  selectedFlight.CATWindow === 1 && !isCoPilotQualified
                                    ? '#fee2e2'
                                    : '#d1fae5',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: `2px solid ${
                                  selectedFlight.CATWindow === 1 && !isCoPilotQualified
                                    ? '#ef4444'
                                    : '#10b981'
                                }`,
                                py: 0.2,
                              }}
                            >
                              <Typography
                                variant="body"
                                fontWeight="bold"
                                color={
                                  selectedFlight.CATWindow === 1 && !isCoPilotQualified
                                    ? '#ef4444'
                                    : '#10b981'
                                }
                              >
                                {selectedFlight.CoPilotQualification}
                              </Typography>
                            </Box>
                          </TableCell>
                          {!shouldHideSafetyColumn && (
                            <TableCell sx={{ py: 2 }}>
                              <Box
                                sx={{
                                  borderRadius: 2,
                                  backgroundColor:
                                    selectedFlight.CATWindow === 1 && !isSafetyQualified
                                      ? '#fee2e2'
                                      : '#d1fae5',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  border: `2px solid ${
                                    selectedFlight.CATWindow === 1 && !isSafetyQualified
                                      ? '#ef4444'
                                      : '#10b981'
                                  }`,
                                  py: 0.2,
                                }}
                              >
                                <Typography
                                  variant="body"
                                  fontWeight="bold"
                                  color={
                                    selectedFlight.CATWindow === 1 && !isSafetyQualified
                                      ? '#ef4444'
                                      : '#10b981'
                                  }
                                >
                                  {selectedFlight.SafetyQualification}
                                </Typography>
                              </Box>
                            </TableCell>
                          )}
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                <CardContent sx={{ p: 1 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 3,
                      backgroundColor: '#eef2ff',
                      p: 2,
                      borderRadius: 2,
                    }}
                  >
                    <Typography variant="h6" fontWeight="bold" color="#1f2937">
                      Available CAT - 3 Crew
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Chip
                        label={`${filteredCrewData.length} Crew Members`}
                        color="primary"
                        sx={{ fontWeight: 'bold', backgroundColor: '#3b82f6', color: 'white' }}
                      />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Filter size={18} color="#3b82f6" />
                        <FormControl size="small" sx={{ minWidth: 120 }}>
                          <InputLabel
                            id="rank-filter-label"
                            sx={{ color: '#3b82f6', fontWeight: 'bold' }}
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
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#3b82f6',
                                borderWidth: 2,
                              },
                              '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#3b82f6',
                              },
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#3b82f6',
                              },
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
                        justifyContent: 'center',
                      }}
                    >
                      <Typography variant="body1" fontWeight="500">
                        No crew members available for this flight.
                      </Typography>
                    </Alert>
                  ) : (
                    <TableContainer sx={{ maxHeight: '400px', overflowY: 'auto' }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow sx={{ backgroundColor: '#eef2ff' }}>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              ID
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              Name
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              Rank
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              Fleet
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              Crew Status
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              Duty Station
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              Standby Type
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              SBY Start Time
                            </TableCell>
                            <TableCell sx={{ fontWeight: 'bold', py: 2, color: '#3b82f6' }}>
                              SBY End Time
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredCrewData.map((crew, index) => (
                            <TableRow
                              key={index}
                              sx={{ '&:hover': { backgroundColor: '#f0f9ff' } }}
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
                                    backgroundColor: getRankColor(crew.rank) + '20',
                                    color: getRankColor(crew.rank),
                                    fontWeight: 'bold',
                                    borderRadius: 2,
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Typography variant="body2">{crew.fleet}</Typography>
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Chip
                                  label={crew.crewStatus}
                                  size="small"
                                  sx={{
                                    backgroundColor: getCrewStatusColor(crew.crewStatus) + '20',
                                    color: getCrewStatusColor(crew.crewStatus),
                                    fontWeight: 'bold',
                                    borderRadius: 2,
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Typography variant="body2">{crew.base}</Typography>
                              </TableCell>
                              <TableCell sx={{ py: 2 }}>
                                <Chip
                                  label={crew.sbyCode}
                                  size="small"
                                  sx={{
                                    backgroundColor: getSbyTypeColor(crew.sbyCode),
                                    color: 'white',
                                    fontWeight: 'bold',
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
