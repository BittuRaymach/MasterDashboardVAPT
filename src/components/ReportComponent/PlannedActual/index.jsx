import { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Paper, Button, Alert, Snackbar, Badge, Typography } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import HeaderSection from './components/HeaderSection';
import FilterSection from './components/FilterSection';
import ReportListTable from './components/ReportListTable';
import ExportDialog from './components/ExportDialog';
import AirplaneLoader from '../../Loader/AirplaneLoader';
import { aixApi } from '../../../app/services/api';

// Define mandatory columns that should always be included
const MANDATORY_COLUMNS = ['ID', 'Name', 'Rank', 'Base', 'Fleet', 'CrewStatus', 'RosterType'];

// Function to generate dynamic columns based on data
const generateColumns = (data) => {
  if (!data || data.length === 0) return [];

  // Get all keys from the first data row
  const allKeys = Object.keys(data[0]);

  // Fixed columns that should appear first
  const fixedColumns = ['ID', 'Name', 'Rank', 'Base', 'Fleet', 'CrewStatus', 'RosterType'];

  // Extract date columns (keys that are not in fixedColumns)
  const dateColumns = allKeys.filter((key) => !fixedColumns.includes(key));

  // Sort date columns by day of month - FIXED: Added null check
  dateColumns.sort((a, b) => {
    // Extract day number from date strings like "10th August", "11th August", etc.
    const matchA = a.match(/^(\d+)/);
    const matchB = b.match(/^(\d+)/);

    // If no digits found in either column, keep original order
    if (!matchA || !matchB) return 0;

    const dayA = parseInt(matchA[0]);
    const dayB = parseInt(matchB[0]);
    return dayA - dayB;
  });

  // Create column definitions
  const columns = [
    ...fixedColumns.map((field) => ({
      field,
      headerName: field,
      minWidth: 100,
      flex: 0.5,
      renderCell: (params) => (
        <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
          {params.value ?? (field === 'ID' ? '0' : '-')}
        </Box>
      ),
    })),
    ...dateColumns.map((field) => ({
      field,
      headerName: field,
      minWidth: 150,
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ fontFamily: 'Montserrat', textAlign: 'center', width: '100%' }}>
          {params.value ?? '-'}
        </Box>
      ),
    })),
  ];

  return columns;
};

const PlannedvsActual = () => {
  // State management
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({
    MonthYear: '',
    CrewID: '',
    CrewType: [],
    Rank: [],
    Base: [],
    FleetType: [],
    CrewStatus: [],
  });
  const [sortModel, setSortModel] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info',
  });
  const [loading, setLoading] = useState(true);
  const [headerImage, setHeaderImage] = useState(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState([]);

  // Generate dynamic columns based on data
  const columns = useMemo(() => {
    // Only generate columns if data exists and is not empty
    if (!data || data.length === 0) return [];
    return generateColumns(data);
  }, [data]);

  // Initialize selected columns when columns change
  useEffect(() => {
    if (columns.length > 0) {
      setSelectedColumns(columns.map((col) => col.field));
    }
  }, [columns]);

  // Predefined options for multi-select filters
  const filterOptions = {
    CrewType: ['FD', 'CC'],
    Rank: ['CP', 'FO', 'CC', 'SCC', 'GI'],
    Base: [
      'BBI',
      'BLR',
      'BOM',
      'CCJ',
      'CCU',
      'COK',
      'CNN',
      'DEL',
      'HYD',
      'IXE',
      'JAI',
      'LKO',
      'MAA',
      'TRV',
      'TRZ',
    ],
    FleetType: ['32F', '737', '32F,737'],
    CrewStatus: ['DE', 'Expat Line Crew', 'Line Crew', 'LTC', 'TRI'],
  };

  // Load header image
  useEffect(() => {
    const img = new Image();
    img.src = '../../../assets/pdf/Header.png';
    img.onload = () => {
      setHeaderImage(img.src);
    };
  }, []);

  // Fetch data function
  const fetchData = useCallback(async (currentFilters) => {
    try {
      setLoading(true);
      // Build query parameters
      const params = new URLSearchParams();
      params.append('ReportName', 'ActualPlanned');
      // Add filter parameters
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value) {
          if (Array.isArray(value)) {
            // Only append multi-select filter if not all options are selected
            if (value.length > 0 && value.length !== filterOptions[key]?.length) {
              let paramValue = value;
              // Special handling for CrewStatus: map display names to API values
              if (key === 'CrewStatus') {
                paramValue = value.map((v) => filterOptions[v] || v);
                // Use 'Designation' as the param name instead of 'CrewStatus'
                params.append('Designation', paramValue.join(','));
                return;
              }
              params.append(key, paramValue.join(','));
            }
            // If all options are selected or array is empty, skip the parameter (implies "all")
          } else if (typeof value === 'string' && value.trim() !== '') {
            params.append(key, value);
          }
        }
      });
      const response = await aixApi.get(`/getReports?${params.toString()}`);
      if (response.data) {
        // Handle case where response might be a single object instead of an array
        const reportData = response.data.Report;
        if (Array.isArray(reportData)) {
          setData(reportData);
        } else if (reportData) {
          setData([reportData]); // Convert single object to array
        } else {
          setData([]);
        }

        setSnackbar({
          open: true,
          message: 'Data loaded successfully',
          severity: 'success',
        });
      }
    } catch (err) {
      setData([]);
      setSnackbar({
        open: true,
        message: 'Error fetching data: ' + err.message,
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data fetch on mount
  useEffect(() => {
    setLoading(false); // Set loading to false initially
  }, []);

  // Event handlers
  const handleFilterChange = useCallback(
    (field) => (value) => {
      setFilters((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    [],
  );

  const handleResetFilters = useCallback(() => {
    setFilters({
      MonthYear: '',
      CrewID: '',
      CrewType: [],
      Rank: [],
      Base: [],
      FleetType: [],
      CrewStatus: [],
    });
  }, []);

  const handleApplyFilters = useCallback(() => {
    if (!filters.MonthYear) {
      setSnackbar({
        open: true,
        message: 'Month & Year is required',
        severity: 'error',
      });
      return;
    }
    fetchData(filters);
  }, [filters, fetchData]);

  // Memoize the filtered and sorted data
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    let result = [...data];
    // Apply sorting
    if (sortModel.length > 0) {
      const { field, sort } = sortModel[0];
      result.sort((a, b) => {
        // Add null checks for a[field] and b[field]
        if (a[field] === null && b[field] === null) return 0;
        if (a[field] === null) return sort === 'asc' ? -1 : 1;
        if (b[field] === null) return sort === 'asc' ? 1 : -1;

        if (a[field] < b[field]) return sort === 'asc' ? -1 : 1;
        if (a[field] > b[field]) return sort === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [data, sortModel]);

  if (loading) {
    return <AirplaneLoader message="Fetch Planned vs Actual Report" />;
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <HeaderSection headerImage={headerImage} handleResetFilters={handleResetFilters} />
        <FilterSection
          filters={filters}
          handleFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
        />
      </Paper>
      <Box
        sx={{
          my: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() => setDownloadOpen(true)}
            sx={{
              bgcolor: '#0097A7',
              '&:hover': {
                bgcolor: '#00838F',
              },
              fontFamily: 'Montserrat',
            }}
            disabled={loading || !data || data.length === 0}
          >
            Download
          </Button>
          <Badge badgeContent={processedData.length} color="primary" max={9999}>
            <Typography variant="body2" color="text.secondary" fontFamily="Montserrat">
              Showing {processedData.length} records
            </Typography>
          </Badge>
        </Box>
      </Box>
      {!loading && (!data || data.length === 0) ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '200px',
            width: '100%',
            bgcolor: 'white',
            borderRadius: 1,
            boxShadow: 1,
          }}
        >
          <Typography
            variant="h6"
            color="textSecondary"
            sx={{ textAlign: 'center', fontFamily: 'Montserrat' }}
          >
            No data available. Please select filters and click Apply to fetch data.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
          <ReportListTable
            data={processedData}
            loading={loading}
            sortModel={sortModel}
            onSortModelChange={setSortModel}
            columns={columns} // Pass columns to ReportListTable
          />
        </Box>
      )}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      <ExportDialog
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        data={processedData}
        columns={columns}
        filters={filters}
        mandatoryColumns={MANDATORY_COLUMNS}
        selectedColumns={selectedColumns}
        handleColumnToggle={(column) => {
          setSelectedColumns((prev) =>
            prev.includes(column) ? prev.filter((col) => col !== column) : [...prev, column],
          );
        }}
        handleSelectAllColumns={() => {
          setSelectedColumns(
            selectedColumns.length === columns.length
              ? MANDATORY_COLUMNS
              : columns.map((col) => col.field),
          );
        }}
      />
    </Box>
  );
};

export default PlannedvsActual;
