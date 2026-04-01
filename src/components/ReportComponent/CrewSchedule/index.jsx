import { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Paper, Button, Alert, Snackbar, Badge, Typography } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import HeaderSection from './components/HeaderSection';
import FilterSection from './components/FilterSection';
import ReportListTable, {
  defaultColumns,
  DEFAULT_VISIBLE_COLUMNS,
} from './components/ReportListTable';
import ExportDialog from './components/ExportDialog';
import AirplaneLoader from '../../Loader/AirplaneLoader';
import { aixApi } from '../../../app/services/api';

// Default filter options
const defaultFilterOptions = {
  Base: [
    'BDQ',
    'BLR',
    'BOM',
    'CCJ',
    'CCU',
    'CNN',
    'DEL',
    'HYD',
    'IDR',
    'IXC',
    'IXE',
    'JAI',
    'LKO',
    'MAA',
    'TRV',
    'TRZ',
  ],
  Designation: ['DE', 'TRI', 'LTC', 'LINE CREW', 'UT'],
  FleetType: ['32F', '737', '32F,737'],
  Rank: ['CP', 'FO', 'CC', 'SCC', 'TRCC'],
  TrainingType: ['Ground Training', 'Sim Training', 'Line Training'],
  Timezone: ['UTC', 'IST'],
};

// Helper: First day of current month
const getFirstDayOfMonth = () => {
  const now = new Date();
  // Get the year and month
  const year = now.getFullYear();
  const month = now.getMonth();
  // Create a new date for the first day of the current month
  const firstDay = new Date(year, month, 2);
  // Format as YYYY-MM-DD
  return firstDay.toISOString().split('T')[0];
};

// Helper: Today
const getToday = () => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};

const CrewSchedule = () => {
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({
    Rank: [],
    FleetType: [],
    Base: [],
    Designation: [],
    TrainingType: [],
    CrewID: '',
    FromDate: getFirstDayOfMonth(), // Fixed to use the helper function
    ToDate: getToday(), // Should be today
    Timezone: 'UTC', // Default = UTC
  });

  const [sortModel, setSortModel] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info',
  });
  const [loading, setLoading] = useState(false);
  const [headerImage, setHeaderImage] = useState(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  // Initialize with default visible columns
  const [selectedColumns, setSelectedColumns] = useState(DEFAULT_VISIBLE_COLUMNS);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Load header image
  useEffect(() => {
    const img = new Image();
    img.src = '../../assets/pdf/header.png';
    img.onload = () => setHeaderImage(img.src);
  }, []);

  // Fetch data – always include Timezone
  const fetchData = useCallback(async (currentFilters) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('ReportName', 'CrewSchedule');

      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value === undefined || value === null) return;

        if (Array.isArray(value) && value.length > 0) {
          params.append(key, value.join(','));
        } else if (typeof value === 'string' && value.trim()) {
          params.append(key, value.trim());
        } else if (key === 'Timezone') {
          // Always send Timezone even if not changed
          params.append('Timezone', currentFilters.Timezone || 'UTC');
        }
      });

      const response = await aixApi.get(`/getReports?${params.toString()}`);

      if (response.data?.Report) {
        const transformed = response.data.Report.map((item) => ({
          'Crew ID': item.ID,
          'Crew Name': item.Name,
          Rank: item.Rank,
          'Fleet Type': item.Fleet,
          Base: item.Base,
          Designation: item.CrewStatus,
          'Roster Code': item.RosterCode,
          'Duty Date': item.DutyDate,
          'Flight Number': item.FlightNumber,
          Sector: item.Sector,
          ATA: item.ATA,
          ATD: item.ATD,
          Duration: item.Duration,
          Duty: item.Duty,
          'Duty Station': item.DutyStation,
          Role: item.Role,
          'Training Role': item.TrainingRole,
          Duration_HHMM: item.Duration_HHMM, // Add this field if available
        }));
        setData(transformed);
        setDataLoaded(true);
        setSnackbar({
          open: true,
          message: `Loaded ${transformed.length} records`,
          severity: 'success',
        });
      } else {
        setData([]);
        setDataLoaded(true);
      }
    } catch (err) {
      setData([]);
      setDataLoaded(true);
      setSnackbar({
        open: true,
        message: 'Error: ' + (err.response?.data?.message || err.message),
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFilterChange = useCallback(
    (field) => (value) => {
      setFilters((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleResetFilters = useCallback(() => {
    const reset = {
      Rank: [],
      FleetType: [],
      Base: [],
      Designation: [],
      TrainingType: [],
      CrewID: '',
      FromDate: getFirstDayOfMonth(),
      ToDate: getToday(),
      Timezone: 'UTC',
    };
    setFilters(reset);
    setDataLoaded(false);
    setData([]);
  }, []);

  const handleApplyFilters = useCallback(() => fetchData(filters), [filters, fetchData]);

  const processedData = useMemo(() => {
    if (!data) return [];
    const result = [...data];
    if (sortModel[0]) {
      const { field, sort } = sortModel[0];
      result.sort((a, b) => {
        if (a[field] < b[field]) return sort === 'asc' ? -1 : 1;
        if (a[field] > b[field]) return sort === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [data, sortModel]);

  if (loading) return <AirplaneLoader message="Loading Crew Schedule..." />;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Paper sx={{ p: 2, mb: 1 }}>
        <HeaderSection
          headerImage={headerImage}
          hasValidFilters={() => true}
          handleSaveFilter={() => {}}
          handleResetFilters={handleResetFilters}
        />
        <FilterSection
          filters={filters}
          handleFilterChange={handleFilterChange}
          ranks={defaultFilterOptions.Rank}
          fleetTypes={defaultFilterOptions.FleetType}
          bases={defaultFilterOptions.Base}
          designations={defaultFilterOptions.Designation}
          trainingTypes={defaultFilterOptions.TrainingType}
          timezones={defaultFilterOptions.Timezone}
          onApplyFilters={handleApplyFilters}
        />
      </Paper>

      <Box
        sx={{
          mt: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() => setDownloadOpen(true)}
            disabled={loading || data.length === 0}
            sx={{
              bgcolor: '#0097A7',
              '&:hover': { bgcolor: '#00838F' },
              fontFamily: 'Montserrat',
            }}
          >
            Download Options
          </Button>
          <Badge badgeContent={processedData.length} color="primary" max={9999}>
            <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Montserrat' }}>
              Showing {processedData.length} records
            </Typography>
          </Badge>
        </Box>
      </Box>

      {!dataLoaded ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 200,
            bgcolor: 'white',
            borderRadius: 1,
            boxShadow: 1,
          }}
        >
          <Typography variant="h6" color="textSecondary" sx={{ fontFamily: 'Montserrat' }}>
            Please select filters and click Apply to fetch data.
          </Typography>
        </Box>
      ) : data.length === 0 ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 200,
            bgcolor: 'white',
            borderRadius: 1,
            boxShadow: 1,
          }}
        >
          <Typography variant="h6" color="textSecondary" sx={{ fontFamily: 'Montserrat' }}>
            No data available. Adjust filters and click Apply.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
          <ReportListTable
            data={processedData}
            loading={loading}
            sortModel={sortModel}
            onSortModelChange={setSortModel}
          />
        </Box>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((p) => ({ ...p, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <ExportDialog
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        data={processedData}
        columns={defaultColumns}
        filters={filters}
        selectedColumns={selectedColumns}
        handleColumnToggle={(col) =>
          setSelectedColumns((prev) =>
            prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
          )
        }
        handleSelectAllColumns={() =>
          setSelectedColumns(
            selectedColumns.length === defaultColumns.length
              ? []
              : defaultColumns.map((c) => c.field),
          )
        }
      />
    </Box>
  );
};

export default CrewSchedule;
