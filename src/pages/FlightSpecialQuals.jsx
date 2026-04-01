import { Box, Container, Alert, Snackbar, Typography } from '@mui/material';
import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import StatsCards from '../components/FlightSpecialQuals/StatsCards';
import FlightTable from '../components/FlightSpecialQuals/FlightTable';
import StandbyCrew from '../components/FlightSpecialQuals/StandbyCrew';
import FlightPopup from '../components/FlightSpecialQuals/FlightPopup';
import FilterCard from '../components/FlightSpecialQuals/FilterCard';
import { fetchSbyQual } from '../app/features/FlightSpecialQuals/getSbyQualSlice';
import FlightSpecialQualsLoader from '../components/Loader/FlightSpecialQualsLoader';
import { fetchPilotQualification } from '../app/features/FlightSpecialQuals/getPilotQualificationSlice';
import Navbar from '../components/Navbar';
import { fetchGetUpdatedAt } from '../app/features/LoadDate/getUpdatedAtSlice';

const FlightSpecialQuals = () => {
  const getCurrentMonthYear = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };
  
  const normalizeDate = useCallback((dateStr) => {
    if (!dateStr) return '';
    if (dateStr.includes('-') && dateStr.split('-').length === 3) {
      if (dateStr.match(/\d{4}-\d{2}-\d{2}/)) return dateStr;
      if (dateStr.match(/\d{2}-\d{2}-\d{4}/)) {
        const [dd, mm, yyyy] = dateStr.split('-');
        return `${yyyy}-${mm}-${dd}`;
      }
    } else {
      const date = new Date(dateStr);
      return date.toISOString().split('T')[0];
    }
    return '';
  }, []);

  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    flightNumber: [],
    station: [],
    base: '',
    rank: '',
    fleet: [],
    standbyType: '',
    dutyStation: [],
    crewRank: [],
    crewFleet: [],
    vacancyType: [],
    monthYear: [getCurrentMonthYear()],
    date: [],
    flightType: [],
    legality: 'all',
  });
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [selectedStandbyType, setSelectedStandbyType] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showEmptyDataAlert, setShowEmptyDataAlert] = useState(false);
  const [showRefreshAlert, setShowRefreshAlert] = useState(false);

  // Use default empty objects to prevent undefined errors
  const pilotQualificationState = useSelector((state) => state.pilotQualification) || {};
  const sbyQualState = useSelector((state) => state.sbyQual) || {};
  const updatedAtState = useSelector((state) => state.updatedAt) || {};

  const { data: vacantComplement = [] } = pilotQualificationState;
  const { data: standByCrewData = [] } = sbyQualState;
  const { data: loadDate = [] } = updatedAtState;

  const STANDBYLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item?.Dashboard === 'STANDBYDashboard')?.lastupdated
    : undefined;
  const fetchedRef = useRef(false);
  const alertTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isInitialLoading && !isRefreshing && vacantComplement && vacantComplement.length === 0) {
      setShowEmptyDataAlert(true);
      const timer = setTimeout(() => {
        setShowEmptyDataAlert(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isInitialLoading, isRefreshing, vacantComplement]);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchInitialData = async () => {
      try {
        setIsInitialLoading(true);
        await Promise.all([
          dispatch(fetchPilotQualification()),
          dispatch(fetchSbyQual()),
          dispatch(fetchGetUpdatedAt()),
        ]);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setIsInitialLoading(false);
      }
    };

    fetchInitialData();

    const interval = setInterval(async () => {
      try {
        setIsRefreshing(true);
        setShowRefreshAlert(true);
        await Promise.all([
          dispatch(fetchPilotQualification()),
          dispatch(fetchSbyQual()),
          dispatch(fetchGetUpdatedAt()),
        ]);
      } catch (error) {
        console.error('Error refreshing data:', error);
      } finally {
        setIsRefreshing(false);
        setTimeout(() => setShowRefreshAlert(false), 5000);
      }
    }, 5 * 60 * 1000);

    const currentAlertTimeout = alertTimeoutRef.current;
    return () => {
      clearInterval(interval);
      if (currentAlertTimeout) clearTimeout(currentAlertTimeout);
    };
  }, [dispatch]);

  // Optimized filter change handler with debouncing
  const handleFilterChange = useCallback(
    (field) => (event, newValue) => {
      // Use functional update to ensure we're working with the latest state
      setFilters((prev) => ({
        ...prev,
        [field]: newValue || [],
      }));
    },
    [],
  );

  const handleLegalityChange = useCallback((value) => {
    setFilters((prev) => ({
      ...prev,
      legality: value,
    }));
  }, []);

  // Simplified reset handler
  const handleResetFilters = useCallback(() => {
    setFilters({
      flightNumber: [],
      station: [],
      base: '',
      rank: '',
      fleet: [],
      standbyType: '',
      dutyStation: [],
      crewRank: [],
      crewFleet: [],
      vacancyType: [],
      monthYear: [getCurrentMonthYear()],
      date: [],
      flightType: [],
      legality: 'all',
    });
  }, []);

  const handleRowClick = useCallback((flight) => {
    setSelectedFlight({
      ...flight,
      flightKey: flight.FlightKey,
    });
    setPopupOpen(true);
  }, []);

  const handleClosePopup = useCallback(() => {
    setPopupOpen(false);
    setSelectedFlight(null);
  }, []);

  const handleSort = useCallback((key) => {
    setSortConfig((prev) => {
      let direction = 'asc';
      if (prev.key === key && prev.direction === 'asc') {
        direction = 'desc';
      }
      return { key, direction };
    });
  }, []);

  const handleStandbyTypeClick = useCallback((type) => {
    setSelectedStandbyType((prev) => (prev === type ? null : type));
  }, []);

  // Simplified flightData: Direct use of API data, minimal transformation
  const flightData = useMemo(() => {
    if (!vacantComplement || !Array.isArray(vacantComplement) || vacantComplement.length === 0) {
      return [];
    }

    const dateObj = new Date();
    const displayDateTemplate = dateObj
      .toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
      .split('/')
      .join('-');

    // Determine flight type based on CATWindow and TrainingFlight
    return vacantComplement.map((flight) => {
      const sortDate = normalizeDate(flight.FlightDate);
      const displayDate = sortDate ? sortDate.split('-').reverse().join('-') : displayDateTemplate;
      const sector = flight.Sector || '';
      let flightType = 'Regular';

      if (flight.CATWindow === 1) {
        flightType = 'CAT';
      } else if (flight.TrainingFlight === 1) {
        flightType = 'Training';
      }

      // Direct API fields, minimal additions
      return {
        // Core API fields
        FlightNo: flight.FlightNo,
        AircraftType: flight.AircraftType,
        Fleet: flight.Fleet,
        FlightDate: flight.FlightDate,
        Sector: sector,
        TailNo: flight.TailNo,
        DepartureTime: flight.DepartureTime,
        ArrivalTime: flight.ArrivalTime,
        PICQualification: flight.PICQualification,
        CoPilotQualification: flight.CoPilotQualification,
        TakeOffAirfield: flight.TakeOffAirfield,
        LandingAirfield: flight.LandingAirfield,
        CATWindow: flight.CATWindow,
        TrainingFlight: flight.TrainingFlight,
        Vacant_PIC: flight.Vacant_PIC || 0,
        Vacant_CoPilot: flight.Vacant_CoPilot || 0,
        Legality: flight.Legality || 0,
        FlightKey: flight.FlightKey,
        CoPilot: flight.CoPilot,
        PIC: flight.PIC,
        Safety: flight.Safety || '-',
        SafetyQualification: flight.SafetyQualification || '-',
        DepartureIATA: flight.DepartureIATA,
        ArrivalIATA: flight.ArrivalIATA,
        Trainee: flight.Trainee,
        // Minimal derived fields only
        date: displayDate,
        sortDate: sortDate,
        startTime: flight.DepartureTime?.split(' ')[1] || '',
        endTime: flight.ArrivalTime?.split(' ')[1] || '',
        flightType: flightType,
      };
    });
  }, [vacantComplement, normalizeDate]);

  // Memoize filter options with better error handling
  const filterOptions = useMemo(() => {
    if (!flightData || flightData.length === 0) {
      return {
        availability: {
          flightNumber: [],
          station: [],
          fleet: [],
          vacancyType: ['CP', 'FO'],
          date: [],
          flightType: ['CAT', 'Non CAT', 'TRG'],
        },
      };
    }

    const flightNumbers = [...new Set(flightData.map((flight) => flight.FlightNo))].sort();

    // Safely extract stations with proper null checks - using both DepartureIATA and ArrivalIATA
    const stations = new Set();
    flightData.forEach((flight) => {
      // Fallback to departure and arrival if IATA codes are not available
      if (flight.DepartureIATA && flight.DepartureIATA.trim() !== '') {
        stations.add(flight.DepartureIATA);
      }
      if (flight.ArrivalIATA && flight.ArrivalIATA.trim() !== '') {
        stations.add(flight.ArrivalIATA);
      }
    });

    const stationArray = Array.from(stations).sort();
    const fleets = [...new Set(flightData.map((flight) => flight.Fleet || 'null'))].sort();
    const dates = [...new Set(flightData.map((flight) => flight.sortDate))].sort();

    return {
      availability: {
        flightNumber: flightNumbers,
        station: stationArray,
        fleet: fleets,
        vacancyType: ['CP', 'FO'],
        date: dates,
        flightType: ['CAT', 'Non CAT', 'TRG'],
      },
    };
  }, [flightData]);

  // Optimize filtered flight data with early returns and efficient filtering
  const filteredFlightData = useMemo(() => {
    if (!flightData || flightData.length === 0) return [];

    // If no filters are applied, return all data
    if (
      !filters.flightNumber.length &&
      !filters.station.length &&
      !filters.fleet.length &&
      !filters.date.length &&
      !filters.flightType.length &&
      filters.legality === 'all'
    ) {
      return flightData;
    }

    // Pre-compute filter values for efficiency
    const flightNumberSet = new Set(filters.flightNumber);
    const stationSet = new Set(filters.station);
    const fleetSet = new Set(filters.fleet);
    const dateSet = new Set(filters.date);
    const flightTypeSet = new Set(filters.flightType);

    return flightData.filter((flight) => {
      // Flight number filter
      if (flightNumberSet.size > 0 && !flightNumberSet.has(flight.FlightNo)) {
        return false;
      }

      // Station filter with null checks - checking both IATA codes and fallback values
      if (stationSet.size > 0) {
        const departure = flight.DepartureIATA || '';
        const arrival = flight.ArrivalIATA || '';
        if (!stationSet.has(departure) && !stationSet.has(arrival)) {
          return false;
        }
      }

      // Fleet filter
      if (fleetSet.size > 0 && !fleetSet.has(flight.Fleet || 'null')) {
        return false;
      }

      // Date filter
      if (dateSet.size > 0 && !dateSet.has(flight.sortDate)) {
        return false;
      }

      // Flight type filter
      if (flightTypeSet.size > 0) {
        let isIncluded = false;
        if (flightTypeSet.has('CAT') && flight.CATWindow === 1) {
          isIncluded = true;
        }
        if (flightTypeSet.has('Non CAT') && flight.CATWindow !== 1 && flight.TrainingFlight !== 1) {
          isIncluded = true;
        }
        if (
          (flightTypeSet.has('TRG') || flightTypeSet.has('Training')) &&
          flight.TrainingFlight === 1
        ) {
          isIncluded = true;
        }
        if (!isIncluded) {
          return false;
        }
      }

      // Legality filter
      if (filters.legality !== 'all') {
        const isLegal = flight.Legality === 1;
        if (
          (filters.legality === 'legal' && !isLegal) ||
          (filters.legality === 'illegal' && isLegal)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [flightData, filters]);

  // Memoize sorted flight data
  const sortedFlightData = useMemo(() => {
    if (!sortConfig.key) {
      return filteredFlightData;
    }

    const direction = sortConfig.direction === 'asc' ? 1 : -1;

    return [...filteredFlightData].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      // Handle different data types
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return aValue.localeCompare(bValue) * direction;
      }

      if (aValue < bValue) return -1 * direction;
      if (aValue > bValue) return 1 * direction;
      return 0;
    });
  }, [filteredFlightData, sortConfig]);

  // Memoize statistics
  const statistics = useMemo(() => {
    const cat3FlightCount = filteredFlightData.reduce(
      (total, flight) => total + (flight.CATWindow === 1 ? 1 : 0),
      0,
    );
    const trainingFlightCount = filteredFlightData.reduce(
      (total, flight) => total + (flight.TrainingFlight === 1 ? 1 : 0),
      0,
    );
    const illegalFlights = filteredFlightData.reduce(
      (total, flight) => total + (flight.Legality === 0 ? 1 : 0),
      0,
    );
    const uniqueFlightCount = filteredFlightData.length;

    return {
      cat3FlightCount,
      trainingFlightCount,
      illegalFlights,
      uniqueFlightCount,
    };
  }, [filteredFlightData]);

  // Memoize crew data with optimized filtering
  const crewData = useMemo(() => {
    if (!standByCrewData || !Array.isArray(standByCrewData)) {
      return {
        availableCAT3QualifiedCrew: 0,
        standbyAvailable: [],
        sampleCrewData: [],
      };
    }

    // Pre-compute filter values for efficiency
    const stationSet = new Set(filters.station);
    const fleetSet = new Set(filters.fleet);
    const vacancyTypeSet = new Set(filters.vacancyType);
    const dateSet = new Set(filters.date);

    // Filter crew data based on filters
    const filteredCrew = standByCrewData.filter((crew) => {
      let match = true;

      if (stationSet.size > 0) {
        match = match && stationSet.has(crew.DutyStation);
      }

      if (fleetSet.size > 0) {
        match = match && fleetSet.has(crew.Fleet || 'null');
      }

      if (vacancyTypeSet.size > 0) {
        match = match && vacancyTypeSet.has(crew.Rank);
      }

      if (dateSet.size > 0) {
        match = match && dateSet.has(normalizeDate(crew.Date));
      }

      return match;
    });

    // Calculate available CAT3 qualified crew
    const qualifiedCrewMap = new Map();
    filteredCrew.forEach((crew) => {
      if (crew.ID) {
        qualifiedCrewMap.set(crew.ID.trim(), {
          name: crew.Name,
          rank: crew.Rank,
          station: crew.DutyStation,
          fleet: crew.Fleet,
          qualifications: crew.Qualification,
        });
      }
    });

    // Calculate standby available
    const colorPalette = [
      { color: '#f59e0b', bgColor: '#fef3c7' },
      { color: '#3b82f6', bgColor: '#dbeafe' },
      { color: '#10b981', bgColor: '#d1fae5' },
      { color: '#ec4899', bgColor: '#fce7f3' },
      { color: '#8b5cf6', bgColor: '#ede9fe' },
      { color: '#ef4444', bgColor: '#fee2e2' },
      { color: '#14b8a6', bgColor: '#ccfbf1' },
      { color: '#f97316', bgColor: '#ffedd5' },
    ];

    const uniqueSBYCodes = [
      ...new Set(filteredCrew.filter((crew) => crew.SBY_Code).map((crew) => crew.SBY_Code)),
    ];

    const colorMap = uniqueSBYCodes.reduce((acc, code, index) => {
      const colorIndex = index % colorPalette.length;
      acc[code] = colorPalette[colorIndex];
      return acc;
    }, {});

    const groups = filteredCrew.reduce((acc, crew) => {
      const type = crew.SBY_Code || 'UNKNOWN';
      const crewId = crew.ID?.trim();
      const date = normalizeDate(crew.Date);

      if (!crewId || !date) return acc;

      const compositeKey = `${crewId}_${date}_${type}`;

      if (!acc[type]) {
        acc[type] = { type, count: 0, uniqueCrewDates: new Set() };
      }

      acc[type].uniqueCrewDates.add(compositeKey);
      return acc;
    }, {});

    const standbyAvailable = Object.keys(groups).map((type) => {
      const colors = colorMap[type] || { color: '#6b7280', bgColor: '#f3f4f6' };
      return {
        type,
        count: groups[type].uniqueCrewDates.size,
        color: colors.color,
        bgColor: colors.bgColor,
      };
    });

    // Prepare sample crew data
    const sampleCrewData = filteredCrew
      .filter((crew) => crew.ID && crew.Name && crew.Rank)
      .map((crew) => ({
        id: crew.ID?.trim() || 'N/A',
        name: crew.Name || 'Unknown',
        rank: crew.Rank || 'N/A',
        fleet: crew.Fleet || 'N/A',
        base: crew.DutyStation || 'N/A',
        crewStatus: crew.CrewStatus || 'Available',
        sbyCode: crew.SBY_Code || 'N/A',
        startTime: crew.StartTime?.split(' ')[1] || 'N/A',
        endTime: crew.EndTime?.split(' ')[1] || 'N/A',
        flightKey: crew.FlightKey || 'N/A',
        date: normalizeDate(crew.Date) || null,
      }));

    return {
      availableCAT3QualifiedCrew: qualifiedCrewMap.size,
      standbyAvailable,
      sampleCrewData,
    };
  }, [standByCrewData, filters, normalizeDate]);

  // Memoize filtered crew data
  const filteredCrewData = useMemo(() => {
    if (!selectedStandbyType) return crewData.sampleCrewData;
    return crewData.sampleCrewData.filter((crew) => crew.sbyCode === selectedStandbyType);
  }, [selectedStandbyType, crewData.sampleCrewData]);

  // Color utility functions
  const getRankColor = useCallback((rank) => {
    const colors = {
      CP: '#3b82f6',
      FO: '#10b981',
      CC: '#f59e0b',
      SCC: '#8b5cf6',
    };
    return colors[rank] || '#6b7280';
  }, []);

  const getSbyTypeColor = useCallback((type) => {
    const colors = {
      DOM_SBY: '#10b981',
      AIRPORT_SBY: '#ec4899',
      HOME_SBY: '#8b5cf6',
      TRG_SBY: '#f59e0b',
      INT_SBY: '#3b82f6',
      LTSBY: '#f97316',
    };
    return colors[type] || '#6b7280';
  }, []);

  const getCrewStatusColor = useCallback((status) => {
    const colors = {
      Available: '#10b981',
      Training: '#f59e0b',
      Off: '#6b7280',
      Leave: '#ef4444',
      UT: '#3b82f6',
      Trainer: '#f59e0b',
    };
    return colors[status] || '#6b7280';
  }, []);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100%',
        backgroundColor: '#f8fafc',
      }}
    >
      <Navbar name="CAT Ops Monitor" />
      {isInitialLoading ? (
        <FlightSpecialQualsLoader />
      ) : (
        <>
          <Container
            maxWidth="xxl"
            sx={{
              flexGrow: 1,
              py: 2,
            }}
          >
            <Box
              sx={{
                position: 'sticky',
                top: 0,
                zIndex: 10,
                backgroundColor: '#f8fafc',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              }}
            >
              <FilterCard
                loadDate={STANDBYLastUpdate}
                filters={filters}
                handleFilterChange={handleFilterChange}
                handleResetFilters={handleResetFilters}
                filterOptions={filterOptions}
                handleLegalityChange={handleLegalityChange}
              />
              <StatsCards
                uniqueFlightCount={statistics.uniqueFlightCount}
                cat3FlightCount={statistics.cat3FlightCount}
                trainingFlightCount={statistics.trainingFlightCount}
                AvailableCAT3QualifiedCrew={crewData.availableCAT3QualifiedCrew}
                IllegalFlights={statistics.illegalFlights}
                flightData={filteredFlightData}
                cat3CrewData={standByCrewData}
                filters={filters}
                normalizeDate={normalizeDate}
              />
            </Box>
            {filteredFlightData.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  my: 5,
                }}
              >
                <Alert
                  severity="info"
                  sx={{
                    borderRadius: 2,
                    fontSize: '1.1rem',
                    py: 2,
                    px: 4,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box
                      component="span"
                      sx={{
                        fontSize: '1.5rem',
                        mr: 2,
                      }}
                    >
                      ℹ️
                    </Box>
                    <Typography variant="body1" fontWeight="500">
                      No Flights with Vacant Complements on given date
                    </Typography>
                  </Box>
                </Alert>
              </Box>
            ) : (
              <>
                <FlightTable
                  sortedFlightData={sortedFlightData}
                  handleRowClick={handleRowClick}
                  sortConfig={sortConfig}
                  handleSort={handleSort}
                />
                <StandbyCrew
                  standbyAvailable={crewData.standbyAvailable}
                  selectedStandbyType={selectedStandbyType}
                  handleStandbyTypeClick={handleStandbyTypeClick}
                  filteredCrewData={filteredCrewData}
                  sampleCrewDataLength={crewData.sampleCrewData.length}
                  getRankColor={getRankColor}
                  getCrewStatusColor={getCrewStatusColor}
                />
              </>
            )}
          </Container>
          <FlightPopup
            popupOpen={popupOpen}
            handleClosePopup={handleClosePopup}
            selectedFlight={selectedFlight}
            sampleCrewData={crewData.sampleCrewData}
            getRankColor={getRankColor}
            getCrewStatusColor={getCrewStatusColor}
            getSbyTypeColor={getSbyTypeColor}
          />
        </>
      )}
      <Snackbar
        open={showEmptyDataAlert}
        autoHideDuration={5000}
        onClose={() => setShowEmptyDataAlert(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="warning"
          onClose={() => setShowEmptyDataAlert(false)}
          sx={{
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            '& .MuiAlert-message': {
              fontSize: '1rem',
              fontWeight: 500,
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              component="span"
              sx={{
                fontSize: '1.5rem',
                mr: 2,
              }}
            >
              ⚠️
            </Box>
            <Typography variant="body1">No flight vacancy data available.</Typography>
          </Box>
        </Alert>
      </Snackbar>
      <Snackbar
        open={showRefreshAlert}
        autoHideDuration={5000}
        onClose={() => setShowRefreshAlert(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity="info"
          onClose={() => setShowRefreshAlert(false)}
          sx={{
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            '& .MuiAlert-message': {
              fontSize: '1rem',
              fontWeight: 500,
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              component="span"
              sx={{
                fontSize: '1.5rem',
                mr: 2,
              }}
            >
              🔄
            </Box>
            <Typography variant="body1">Refreshing Flight Data...</Typography>
          </Box>
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default FlightSpecialQuals;
