import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Button,
  Zoom,
  Slide,
  Fade,
  CircularProgress,
} from '@mui/material';
import { Plane, UserPlus2, AlertTriangle, X, Download } from 'lucide-react';
import { useState, useEffect, useRef, memo } from 'react';
import * as XLSX from 'xlsx-js-style';

const sanitizeString = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const sanitizeFileName = (fileName) => {
  return fileName.replace(/[^\w\s-]/gi, '').replace(/\s+/g, '_');
};

const CountUp = ({ end, duration = 2000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const startTimestamp = Date.now();

    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTimestamp) / duration, 1);

      setCount(Math.floor(progress * end));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [end, duration]);

  return count;
};

const AnimatedTableRow = memo(({ row, headers, index }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), index * 50);
    return () => clearTimeout(timer);
  }, [index]);

  const getRankColor = (rank) => {
    const colors = {
      CP: '#3b82f6',
      FO: '#10b981',
      CC: '#f59e0b',
      SCC: '#8b5cf6',
    };
    return colors[rank] || '#6b7280';
  };

  const getQualificationColor = (qualification) => {
    if (qualification === 'Qualified') return '#10b981';
    if (qualification === 'Not Qualified') return '#ef4444';
    return '#6b7280';
  };

  const getCrewStatusColor = (status) => {
    const colors = {
      Trainer: '#f59e0b',
      Available: '#10b981',
      Training: '#f59e0b',
      Off: '#6b7280',
      Leave: '#ef4444',
      UT: '#3b82f6',
    };
    return colors[status] || '#6b7280';
  };

  return (
    <Zoom in={visible} style={{ transitionDelay: `${index * 30}ms` }}>
      <TableRow
        sx={{
          '&:nth-of-type(odd)': { bgcolor: '#f8fafc' },
          '&:hover': { bgcolor: '#e2e8f0' },
        }}
      >
        {headers.map((header, cellIndex) => (
          <TableCell key={cellIndex}>
            {header === 'Rank' ? (
              <Chip
                label={sanitizeString(row[header])}
                sx={{
                  bgcolor: getRankColor(row[header]),
                  color: 'white',
                  fontWeight: 'bold',
                }}
                size="small"
              />
            ) : header === 'CAT III' || header === 'LVTO' || header === 'CAT SIM' ? (
              <Chip
                label={sanitizeString(row[header])}
                sx={{
                  bgcolor: getQualificationColor(row[header]),
                  color: 'white',
                  fontWeight: 'bold',
                }}
                size="small"
              />
            ) : header === 'CrewStatus' ? (
              <Chip
                label={sanitizeString(row[header])}
                sx={{
                  bgcolor: getCrewStatusColor(row[header]),
                  color: 'white',
                  fontWeight: 'bold',
                }}
                size="small"
              />
            ) : header === 'FlyStatus' ? (
              <Chip
                label={row[header] === 1 ? 'Active' : 'Inactive'}
                color={row[header] === 1 ? 'success' : 'default'}
                size="small"
              />
            ) : (
              sanitizeString(row[header])
            )}
          </TableCell>
        ))}
      </TableRow>
    </Zoom>
  );
});

AnimatedTableRow.displayName = 'AnimatedTableRow';

const StatsPopup = ({ open, onClose, title, data, type }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const tableRef = useRef(null);

  const getTableHeaders = () => {
    switch (type) {
      case 'flights':
        return ['Flight No', 'Date', 'Sector', 'Departure', 'Arrival', 'Aircraft', 'Tail No'];
      case 'cat3Flights':
        return [
          'Flight No',
          'Date',
          'Sector',
          'Departure',
          'Arrival',
          'Aircraft',
          'Tail No',
          'PIC Qualification',
          'CoPilot Qualification',
          'Safety Qualification',
        ];
      case 'trainingFlights':
        return [
          'Flight No',
          'Date',
          'Sector',
          'Departure',
          'Arrival',
          'Aircraft',
          'Tail No',
          'PIC Qualification',
          'CoPilot Qualification',
          'Safety Qualification',
          'Trainee',
        ];
      case 'IllegalFlights':
        return [
          'Flight No',
          'Date',
          'Sector',
          'Departure',
          'Arrival',
          'Aircraft',
          'Tail No',
          'Validity',
          'PIC Qualification',
          'CoPilot Qualification',
          'Safety Qualification',
        ];
      case 'cat3Crew':
        return [
          'ID',
          'Name',
          'Rank',
          'Fleet',
          'Duty Station',
          'Date',
          'Start Time',
          'End Time',
          'SBY Code',
          'CAT III',
          'CAT SIM',
          'LVTO',
          'RHS',
          'Crew Status',
        ];
      default:
        return [];
    }
  };

  const formatData = () => {
    if (!data) return [];

    switch (type) {
      case 'flights':
        return data.map((flight) => ({
          'Flight No': sanitizeString(flight.FlightNo),
          Date: sanitizeString(flight.FlightDate),
          Sector: sanitizeString(flight.Sector),
          Departure: sanitizeString(flight.DepartureTime?.split(' ')[1] || ''),
          Arrival: sanitizeString(flight.ArrivalTime?.split(' ')[1] || ''),
          Aircraft: sanitizeString(flight.AircraftType),
          'Tail No': sanitizeString(flight.TailNo),
        }));
      case 'cat3Flights':
        return data
          .filter((flight) => flight.CATWindow === 1)
          .map((flight) => ({
            'Flight No': sanitizeString(flight.FlightNo),
            Date: sanitizeString(flight.FlightDate),
            Sector: sanitizeString(flight.Sector),
            Departure: sanitizeString(flight.DepartureTime?.split(' ')[1] || ''),
            Arrival: sanitizeString(flight.ArrivalTime?.split(' ')[1] || ''),
            Aircraft: sanitizeString(flight.AircraftType),
            'Tail No': sanitizeString(flight.TailNo),
            'PIC Qualification': sanitizeString(flight.PICQualification),
            'CoPilot Qualification': sanitizeString(flight.CoPilotQualification),
            'Safety Qualification': sanitizeString(flight.SafetyQualification),
          }));
      case 'trainingFlights':
        return data
          .filter((flight) => flight.TrainingFlight === 1)
          .map((flight) => ({
            'Flight No': sanitizeString(flight.FlightNo),
            Date: sanitizeString(flight.FlightDate),
            Sector: sanitizeString(flight.Sector),
            Departure: sanitizeString(flight.DepartureTime?.split(' ')[1] || ''),
            Arrival: sanitizeString(flight.ArrivalTime?.split(' ')[1] || ''),
            Aircraft: sanitizeString(flight.AircraftType),
            'Tail No': sanitizeString(flight.TailNo),
            'PIC Qualification': sanitizeString(flight.PICQualification),
            'CoPilot Qualification': sanitizeString(flight.CoPilotQualification),
            'Safety Qualification': sanitizeString(flight.SafetyQualification),
            Trainee: flight.Trainee || 'N/A',
          }));
      case 'IllegalFlights':
        return data
          .filter((flight) => flight.Legality === 0)
          .map((flight) => ({
            'Flight No': sanitizeString(flight.FlightNo),
            Date: sanitizeString(flight.FlightDate),
            Sector: sanitizeString(flight.Sector),
            Departure: sanitizeString(flight.DepartureTime?.split(' ')[1] || ''),
            Arrival: sanitizeString(flight.ArrivalTime?.split(' ')[1] || ''),
            Aircraft: sanitizeString(flight.AircraftType),
            'Tail No': sanitizeString(flight.TailNo),
            Validity: flight.Legality === 1 ? 'Valid' : 'Invalid',
            'PIC Qualification': sanitizeString(flight.PICQualification),
            'CoPilot Qualification': sanitizeString(flight.CoPilotQualification),
            'Safety Qualification': sanitizeString(flight.SafetyQualification),
          }));
      case 'cat3Crew':
        return data.map((crew) => ({
          ID: sanitizeString(crew.ID?.trim()) || '',
          Name: sanitizeString(crew.Name),
          Rank: sanitizeString(crew.Rank),
          Fleet: sanitizeString(crew.Fleet),
          'Duty Station': sanitizeString(crew.DutyStation),
          Date: sanitizeString(crew.Date),
          'Start Time': sanitizeString(crew.StartTime?.split(' ')[1] || crew.StartTime || ''),
          'End Time': sanitizeString(crew.EndTime?.split(' ')[1] || crew.EndTime || ''),
          'SBY Code': sanitizeString(crew.SBY_Code),
          'CAT III': sanitizeString(crew['CAT III']),
          'CAT SIM': sanitizeString(crew['CAT SIM']),
          LVTO: sanitizeString(crew.LVTO),
          RHS: sanitizeString(crew.RHSLegalStatus),
          'Crew Status': sanitizeString(crew.CrewStatus),
          'Fly Status': crew.FlyStatus,
        }));
      default:
        return [];
    }
  };

  const handleExportExcel = () => {
    setExporting(true);
    try {
      const formattedData = formatData();
      const ws = XLSX.utils.json_to_sheet(formattedData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, title);
      const fileName = sanitizeFileName(title);
      XLSX.writeFile(wb, `${fileName}.xlsx`);
    } catch (error) {
      console.error('Excel Export Error:', error);
      alert('Export failed. Please try again.');
    } finally {
      setTimeout(() => setExporting(false), 1000);
    }
  };

  const formattedData = formatData();
  const headers = getTableHeaders();

  useEffect(() => {
    if (open) {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 300);
      return () => clearTimeout(timer);
    }
  }, [open]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xxl"
      fullWidth
      TransitionComponent={Slide}
      transitionDuration={{ enter: 300, exit: 200 }}
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          bgcolor: '#f8fafc',
          p: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="h5" fontWeight="bold">
            {title}
          </Typography>
          <Chip
            label={`Total: ${formattedData.length}`}
            color="primary"
            sx={{ ml: 2, fontWeight: 'bold' }}
          />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            variant="contained"
            startIcon={exporting ? <CircularProgress size={16} color="inherit" /> : <Download />}
            onClick={handleExportExcel}
            disabled={exporting}
            sx={{ mr: 1 }}
          >
            Export Excel
          </Button>
          <IconButton onClick={onClose}>
            <X />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ p: 2, minHeight: 400 }}>
        {isLoading ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: 300,
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <Fade in={!isLoading} timeout={500}>
            <TableContainer
              component={Paper}
              sx={{ maxHeight: 500, borderRadius: 2 }}
              ref={tableRef}
            >
              <Table stickyHeader aria-label="sticky table">
                <TableHead>
                  <TableRow>
                    {headers.map((header, index) => (
                      <TableCell
                        key={index}
                        sx={{
                          fontWeight: 'bold',
                          bgcolor: '#e2e8f0',
                          color: '#334155',
                          minWidth: type === 'cat3Crew' ? 100 : 'auto',
                        }}
                      >
                        {header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {formattedData.length > 0 ? (
                    formattedData.map((row, rowIndex) => (
                      <AnimatedTableRow
                        key={rowIndex}
                        row={row}
                        headers={headers}
                        index={rowIndex}
                      />
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={headers.length} align="center">
                        <Typography variant="body1" sx={{ py: 3 }}>
                          No data available
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Fade>
        )}
      </DialogContent>
    </Dialog>
  );
};

const StatsCards = ({
  uniqueFlightCount,
  cat3FlightCount,
  AvailableCAT3QualifiedCrew,
  IllegalFlights,
  flightData,
  cat3CrewData,
  trainingFlightCount,
  filters,
  normalizeDate,
}) => {
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState('');
  const [popupTitle, setPopupTitle] = useState('');
  const [popupData, setPopupData] = useState(null);
  
  const getFilteredCAT3Crew = () => {
    if (!cat3CrewData || !Array.isArray(cat3CrewData)) return [];

    const qualifiedCrewMap = new Map();

    cat3CrewData.forEach((crew) => {
      let match = true;
      if (filters.station.length > 0) {
        match = match && filters.station.includes(crew.DutyStation);
      }
      if (filters.fleet.length > 0) {
        match = match && filters.fleet.includes(crew.Fleet || 'null');
      }
      if (filters.vacancyType.length > 0) {
        match = match && filters.vacancyType.includes(crew.Rank);
      }
      if (filters.date.length > 0) {
        match = match && filters.date.includes(normalizeDate(crew.Date));
      }

      if (match && crew.ID) {
        qualifiedCrewMap.set(crew.ID.trim(), crew);
      }
    });

    return Array.from(qualifiedCrewMap.values());
  };

  const handleCardClick = (type) => {
    setPopupType(type);

    switch (type) {
      case 'flights':
        setPopupTitle('All Flights');
        setPopupData(flightData || []);
        break;
      case 'cat3Flights':
        setPopupTitle('CAT 3 Flights');
        setPopupData(flightData || []);
        break;
      case 'trainingFlights':
        setPopupTitle('Training Flights');
        setPopupData(flightData || []);
        break;
      case 'IllegalFlights':
        setPopupTitle('Invalid CAT 3 Flights');
        setPopupData(flightData || []);
        break;
      case 'cat3Crew': {
        setPopupTitle('Available CAT-3 Qualified Crew');
        const cat3QualifiedCrew = getFilteredCAT3Crew();
        setPopupData(cat3QualifiedCrew);
        break;
      }
      default:
        setPopupTitle('');
        setPopupData(null);
    }

    setPopupOpen(true);
  };

  const handleClosePopup = () => {
    setPopupOpen(false);
    setPopupType('');
    setPopupTitle('');
    setPopupData(null);
  };

  return (
    <>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 2.4, md: 2.4 }}>
          <Card
            onClick={() => handleCardClick('flights')}
            sx={{
              background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
              color: 'white',
              boxShadow: 4,
              borderRadius: 3,
              transition: 'transform 0.3s ease, cursor 0.3s ease',
              height: 80,
              cursor: 'pointer',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      textShadow: '1px 1px 2px rgba(0,0,0,0.4)',
                    }}
                  >
                    Flights
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    sx={{ textShadow: '1px 1px 2px rgba(0,0,0,0.4)' }}
                  >
                    <CountUp end={uniqueFlightCount} />
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'pulse 5s infinite',
                  }}
                >
                  <Plane size={20} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 2.4, md: 2.4 }}>
          <Card
            onClick={() => handleCardClick('cat3Flights')}
            sx={{
              background: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)',
              color: 'white',
              boxShadow: 4,
              borderRadius: 3,
              transition: 'transform 0.3s ease, cursor 0.3s ease',
              height: 80,
              cursor: 'pointer',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      textShadow: '1px 1px 2px rgba(0,0,0,0.4)',
                    }}
                  >
                    CAT 3 Flights
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    sx={{ textShadow: '1px 1px 2px rgba(0,0,0,0.4)' }}
                  >
                    <CountUp end={cat3FlightCount} />
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'pulse 5s infinite',
                  }}
                >
                  <Plane size={20} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 2.4, md: 2.4 }}>
          <Card
            onClick={() => handleCardClick('trainingFlights')}
            sx={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #10b981 100%)',
              color: 'white',
              boxShadow: 4,
              borderRadius: 3,
              transition: 'transform 0.3s ease, cursor 0.3s ease',
              height: 80,
              cursor: 'pointer',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      textShadow: '1px 1px 2px rgba(0,0,0,0.4)',
                    }}
                  >
                    Training Flights
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    sx={{ textShadow: '1px 1px 2px rgba(0,0,0,0.4)' }}
                  >
                    <CountUp end={trainingFlightCount} />
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'pulse 5s infinite',
                  }}
                >
                  <Plane size={20} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 2.4, md: 2.4 }}>
          <Card
            onClick={() => handleCardClick('IllegalFlights')}
            sx={{
              background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
              color: 'white',
              boxShadow: 4,
              borderRadius: 3,
              transition: 'transform 0.3s ease, cursor 0.3s ease',
              height: 80,
              cursor: 'pointer',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 6,
              },
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      textShadow: '1px 1px 2px rgba(0,0,0,0.4)',
                    }}
                  >
                    Invalid Flights
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    sx={{ textShadow: '1px 1px 2px rgba(0,0,0,0.4)' }}
                  >
                    <CountUp end={IllegalFlights} />
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'pulse 5s infinite',
                  }}
                >
                  <AlertTriangle size={20} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 2.4, md: 2.4 }}>
          <Card
            onClick={() => handleCardClick('cat3Crew')}
            sx={{
              background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              color: 'white',
              boxShadow: 4,
              borderRadius: 3,
              transition: 'transform 0.3s ease, cursor 0.3s ease',
              height: 80,
              cursor: 'pointer',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 6,
              },
            }}
          >
            <CardContent sx={{ mt: -1, px: 3 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{
                      opacity: 0.9,
                      mb: 1,
                      textShadow: '1px 1px 2px rgba(0,0,0,0.4)',
                    }}
                  >
                    LVTO/CAT 3 Crew on Standby
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    sx={{ textShadow: '1px 1px 2px rgba(0,0,0,0.4)' }}
                  >
                    <CountUp end={AvailableCAT3QualifiedCrew} />
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    animation: 'pulse 5s infinite',
                  }}
                >
                  <UserPlus2 size={20} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <StatsPopup
        open={popupOpen}
        onClose={handleClosePopup}
        title={popupTitle}
        data={popupData}
        type={popupType}
      />
    </>
  );
};

export default StatsCards;
