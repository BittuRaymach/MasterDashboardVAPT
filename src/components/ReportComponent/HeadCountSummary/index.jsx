import { useState, useEffect } from 'react';
import { Box, Paper, Button, Alert, Snackbar, Badge, Typography, Skeleton } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import HeaderSection from './components/HeaderSection';
import FilterSection from './components/FilterSection';
import ExportDialog from './components/ExportDialog';
import ReportTable from './components/ReportTable';
import { aixApi } from '../../../app/services/api';

const HeadCountSummary = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState({
    MonthYear: new Date().toISOString().slice(0, 7),
    CrewType: [],
    Rank: [],
    Base: [],
    Designation: [],
    FleetType: [],
    TrainerType: [],
  });
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState({ field: '', direction: 'asc' });
  const [downloadType, setDownloadType] = useState('excel');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [loading, setLoading] = useState(false);
  const [headerImage, setHeaderImage] = useState(null);
  const [error, setError] = useState(null);
  const [visibleColumns, setVisibleColumns] = useState([]);

  // Load header image
  useEffect(() => {
    const img = new Image();
    img.src = '../../assets/pdf/header.png';
    img.onload = () => {
      setHeaderImage(img.src);
    };
  }, []);

  // Initialize selected columns
  useEffect(() => {
    if (data.length > 0 && selectedColumns.length === 0) {
      const defaultColumns = Object.keys(data[0]);
      setSelectedColumns(defaultColumns);
      setVisibleColumns(defaultColumns);
    }
  }, [data]);

  // Add handleApplyFilters function
  const handleApplyFilters = () => {
    if (!filters.MonthYear) {
      setSnackbar({
        open: true,
        message: 'Please select Month Year',
        severity: 'warning',
      });
      return;
    }
    fetchData(filters);
  };

  const fetchData = async (currentFilters) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.append('ReportName', 'HeadcountSummary');

      if (currentFilters.MonthYear) {
        params.append('MonthYear', currentFilters.MonthYear);
      }

      Object.entries(currentFilters).forEach(([key, value]) => {
        if (key !== 'MonthYear' && value && value.length > 0) {
          params.append(key, value.join(','));
        }
      });

      const response = await aixApi.get(`/getReports?${params.toString()}`);

      if (response.data) {
        setData(response.data.Report);
        setFilteredData(response.data.Report);
      }
    } catch (err) {
      setError(err.message);
      setSnackbar({
        open: true,
        message: 'Error fetching data: ' + err.message,
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const hasValidFilters = () => {
    return (
      filters.MonthYear &&
      Object.values(filters).some((value) =>
        Array.isArray(value) ? value.length > 0 : Boolean(value),
      )
    );
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters({
      MonthYear: new Date().toISOString().slice(0, 7),
      CrewType: [],
      Rank: [],
      Base: [],
      Designation: [],
      FleetType: [],
      TrainerType: [],
    });
    setSnackbar({
      open: true,
      message: 'All filters have been reset',
      severity: 'info',
    });
  };

  const handleSaveFilter = () => {
    if (!hasValidFilters()) {
      setSnackbar({
        open: true,
        message: 'Please select at least one filter before saving',
        severity: 'warning',
      });
      return;
    }
    const filterName = prompt('Enter a name for this filter configuration:');
    if (filterName) {
      setSnackbar({
        open: true,
        message: 'Filter configuration saved successfully',
        severity: 'success',
      });
    }
  };

  const handleSort = (field) => {
    const direction = sortConfig.field === field && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ field, direction });
    const sortedData = [...filteredData].sort((a, b) => {
      if (a[field] === null) return 1;
      if (b[field] === null) return -1;
      if (direction === 'asc') {
        return a[field] < b[field] ? -1 : 1;
      }
      return a[field] > b[field] ? -1 : 1;
    });
    setFilteredData(sortedData);
  };

  const columns =
    data.length > 0
      ? Object.keys(data[0]).map((field) => ({
          field,
          headerName: field,
          flex: 1,
          minWidth: 150,
          renderCell: (params) => (
            <Box
              sx={{
                fontFamily: 'Montserrat, sans-serif',
                whiteSpace: 'normal',
                lineHeight: 1.4,
                p: 1,
              }}
            >
              {params.value}
            </Box>
          ),
        }))
      : [];

  return (
    <Box sx={{ py: 2 }}>
      <Paper
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: 2,
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
          border: '1px solid #e0e0e0',
        }}
      >
        <HeaderSection
          headerImage={headerImage}
          hasValidFilters={hasValidFilters}
          handleSaveFilter={handleSaveFilter}
          handleResetFilters={handleResetFilters}
        />
        <FilterSection
          filters={filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
        />
        {loading ? (
          <Box sx={{ mt: 4, px: 2 }}>
            <Skeleton variant="rectangular" width="100%" height={400} sx={{ borderRadius: 1 }} />
          </Box>
        ) : (
          <>
            {data.length > 0 && (
              <Box
                sx={{
                  mt: 3,
                  px: 2,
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
                    sx={{
                      bgcolor: '#0288d1',
                      '&:hover': { bgcolor: '#0277bd' },
                      fontFamily: 'Montserrat, sans-serif',
                      px: 3,
                      py: 1,
                      borderRadius: 1,
                    }}
                    disabled={loading}
                  >
                    Download Report
                  </Button>
                  <Badge badgeContent={filteredData.length} color="primary" max={9999}>
                    <Typography variant="body2" color="text.secondary" fontFamily="Montserrat">
                      Showing {filteredData.length} of {data.length} records
                    </Typography>
                  </Badge>
                </Box>
              </Box>
            )}
            {data.length > 0 && (
              <Box sx={{ mt: 3, px: 2 }}>
                <ReportTable
                  data={filteredData}
                  columns={columns}
                  visibleColumns={visibleColumns}
                  sortConfig={sortConfig}
                  onSort={handleSort}
                />
              </Box>
            )}
            {!loading && !data.length && (
              <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary" fontFamily="Montserrat">
                  No data available. Please select filters and click Apply to fetch data.
                </Typography>
              </Box>
            )}
          </>
        )}
      </Paper>
      {error && (
        <Alert severity="error" sx={{ mt: 2, mx: 2, borderRadius: 1 }}>
          {error}
        </Alert>
      )}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          sx={{ borderRadius: 1 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      <ExportDialog
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        downloadType={downloadType}
        setDownloadType={setDownloadType}
        selectedColumns={selectedColumns}
        handleColumnToggle={(column) => {
          setSelectedColumns((prev) =>
            prev.includes(column) ? prev.filter((col) => col !== column) : [...prev, column],
          );
        }}
        handleSelectAllColumns={() => {
          setSelectedColumns(
            selectedColumns.length === columns.length ? [] : columns.map((col) => col.field),
          );
        }}
        data={filteredData}
        columns={columns}
        filters={filters}
        handleSort={handleSort}
        sortConfig={sortConfig}
      />
    </Box>
  );
};

export default HeadCountSummary;
