import { useState, useMemo, useCallback } from 'react';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Chip,
  IconButton,
  Typography,
  useTheme,
  alpha,
  Menu,
  MenuItem,
  TablePagination,
  TableFooter,
  CircularProgress,
  Backdrop,
} from '@mui/material';
import { ExportToExcel } from '../ExportComponent';
import AirplaneLoader from '../Loader/AirplaneLoader';
import ExcelFilter from '../ExcelFilter';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

export default function FDCrewDetailsTable({ data, status }) {
  const theme = useTheme();
  const currentDate = new Date().toISOString().split('T')[0];
  const [filters, setFilters] = useState({});
  const [isFiltering, setIsFiltering] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Sorting state
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: 'asc',
  });
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [currentSortColumn, setCurrentSortColumn] = useState(null);

  // Filter data on component mount to include only rows with RankCode "CP" and "FO"
  const filteredData = useMemo(() => {
    return data?.filter((item) => item.RankCode === 'CP' || item.RankCode === 'FO') || [];
  }, [data]);

  // Define the fixed columns with custom widths
  const columns = useMemo(
    () => [
      { field: 'ID', headerName: 'ID', type: 'text', width: 100 },
      { field: 'Name', headerName: 'Name', type: 'text', width: 200 },
      {
        field: 'CrewStatus',
        headerName: 'CrewStatus',
        type: 'text',
        width: 125,
      },
      { field: 'RankCode', headerName: 'Rank', type: 'text', width: 100 },
      { field: 'Base', headerName: 'Base', type: 'text', width: 95 },
      { field: 'FleetType', headerName: 'Fleet', type: 'text', width: 100 },
      { field: 'DateOfBirth', headerName: 'DOB', type: 'date', width: 100 },
      {
        field: 'FunctionCode',
        headerName: 'FunctionCode',
        type: 'text',
        width: 140,
      },
      { field: 'employmentStart', headerName: 'DOJ', type: 'date', width: 100 },
      {
        field: 'FDReleaseDate',
        headerName: 'LineReleaseDate',
        type: 'date',
        width: 150,
      },
      {
        field: 'Lwd',
        headerName: 'LWD',
        type: 'date',
        width: 120,
      },
      {
        field: 'LicenseNumber',
        headerName: 'LicenseNumber',
        type: 'text',
        width: 160,
      },
      { field: 'crewEmail', headerName: 'Email', type: 'text', width: 250 },
    ],
    [],
  );

  // Apply filters and sorting to data
  const filteredTableData = useMemo(() => {
    let data = filteredData;

    // Apply filters
    if (Object.keys(filters).length !== 0) {
      data = data.filter((row) => {
        return Object.entries(filters).every(([column, filter]) => {
          if (!filter) return true;

          if (filter.type === 'value') {
            if (filter.values.length === 0) return true;
            return filter.values.includes(row[column]);
          } else if (filter.type === 'condition') {
            const value = row[column];
            const { condition, value1, value2 } = filter;

            // Handle null/undefined values
            if (value === null || value === undefined) return false;

            switch (condition) {
              case 'equals':
                return String(value) === String(value1);
              case 'notEqual':
                return String(value) !== String(value1);
              case 'greaterThan':
                return Number(value) > Number(value1);
              case 'greaterThanOrEqual':
                return Number(value) >= Number(value1);
              case 'lessThan':
                return Number(value) < Number(value1);
              case 'lessThanOrEqual':
                return Number(value) <= Number(value1);
              case 'between':
                return Number(value) >= Number(value1) && Number(value) <= Number(value2);
              case 'contains':
                return String(value).toLowerCase().includes(String(value1).toLowerCase());
              case 'doesNotContain':
                return !String(value).toLowerCase().includes(String(value1).toLowerCase());
              case 'beginsWith':
                return String(value).toLowerCase().startsWith(String(value1).toLowerCase());
              case 'endsWith':
                return String(value).toLowerCase().endsWith(String(value1).toLowerCase());
              default:
                return true;
            }
          }
          return true;
        });
      });
    }

    // Apply sorting
    if (sortConfig.key) {
      data = [...data].sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        // Handle null/undefined values
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        // Determine column type for proper sorting
        const column = columns.find((col) => col.field === sortConfig.key);
        const columnType = column ? column.type : 'text';

        if (columnType === 'number') {
          const aNum = Number(aValue);
          const bNum = Number(bValue);
          return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum;
        } else if (columnType === 'date') {
          // Handle date sorting properly
          const aDate = new Date(aValue);
          const bDate = new Date(bValue);

          // Check if dates are valid
          if (isNaN(aDate.getTime())) return 1;
          if (isNaN(bDate.getTime())) return -1;

          return sortConfig.direction === 'asc' ? aDate - bDate : bDate - aDate;
        } else {
          // String comparison
          const aStr = String(aValue).toLowerCase();
          const bStr = String(bValue).toLowerCase();
          if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
          if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        }
      });
    }

    return data;
  }, [filteredData, filters, sortConfig, columns]);

  // Prepare rows for the table
  const enhancedRows = useMemo(() => {
    return filteredTableData.map((row, index) => ({
      id: index, // Unique id for each row
      ID: row.ID,
      Name: row.Name,
      CrewStatus: row.CrewStatus,
      RankCode: row.RankCode,
      Base: row.Base,
      FleetType: row.FleetType,
      FunctionCode: row.FunctionCode,
      LicenseNumber: row.LicenseNumber,
      FDReleaseDate: row.FDReleaseDate,
      DateOfBirth: row.DateOfBirth,
      Lwd: row.Lwd,
      employmentStart: row.employmentStart,
      crewEmail: row.crewEmail,
    }));
  }, [filteredTableData]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return enhancedRows.slice(startIndex, startIndex + rowsPerPage);
  }, [enhancedRows, page, rowsPerPage]);

  // Handle sort request
  const handleSortRequest = useCallback((column) => {
    setCurrentSortColumn(column);
    setSortAnchorEl(document.getElementById(`sort-${column}`));
  }, []);

  // Apply sorting
  const applySort = useCallback((column, direction) => {
    setSortConfig({ key: column, direction });
    setSortAnchorEl(null);
  }, []);

  // Debounced filter handler
  const handleFilterChange = useCallback((column, filter) => {
    setIsFiltering(true);

    // Use setTimeout to allow UI to update and show loading state
    setTimeout(() => {
      setFilters((prev) => ({
        ...prev,
        [column]: filter,
      }));
      setPage(0);
      setIsFiltering(false);
    }, 100);
  }, []);

  const clearAllFilters = useCallback(() => {
    setIsFiltering(true);
    setTimeout(() => {
      setFilters({});
      setPage(0);
      setIsFiltering(false);
    }, 100);
  }, []);

  const handleChangePage = useCallback((event, newPage) => {
    setPage(newPage);
  }, []);

  const handleChangeRowsPerPage = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }, []);

  // Count active filters
  const activeFilterCount = Object.values(filters).filter((filter) => filter).length;

  // Replace skeleton loader with airplane loader
  if (status === 'loading') {
    return <AirplaneLoader message="Loading Flight Deck Crew Details..." />;
  }

  return (
    <Container
      maxWidth={false}
      sx={{
        py: { xs: 1, md: 2 },
        px: { xs: 1 },
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        margin: '0 auto',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 'bold',
            color: '#c71b27ff',
            marginRight: 2,
            fontFamily: 'Montserrat',
          }}
        >
          Flight Deck Crew Details
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
            height: 3,
            background: 'linear-gradient(to right, #c71b27ff, transparent)',
          }}
        />
        <Box display="flex" alignItems="center">
          {activeFilterCount > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
              <Chip
                key="filter-chip"
                icon={<FilterAltIcon fontSize="small" />}
                label={`${activeFilterCount} filter${activeFilterCount > 1 ? 's' : ''} applied`}
                color="primary"
                size="small"
                sx={{
                  mr: 1,
                  fontWeight: 500,
                  '& .MuiChip-label': {
                    px: 1,
                  },
                }}
              />
              <IconButton
                onClick={clearAllFilters}
                size="small"
                title="Clear all filters"
                sx={{
                  borderRadius: 1,
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                  },
                }}
              >
                <ClearAllIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
          <ExportToExcel
            apiData={enhancedRows}
            columnDefs={columns}
            fileName={`StatMach_Flight Deck Crew List_${currentDate}`}
          />
        </Box>
      </Box>

      <Paper
        sx={{
          overflow: 'hidden',
          borderRadius: 2,
          boxShadow: theme.shadows[2],
          position: 'relative',
        }}
      >
        {/* Loading Backdrop for Filtering */}
        <Backdrop
          sx={{
            color: '#fff',
            zIndex: (theme) => theme.zIndex.drawer + 1,
            position: 'absolute',
            borderRadius: '8px',
          }}
          open={isFiltering}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <CircularProgress color="inherit" />
            <Typography variant="body2" sx={{ mt: 1, color: 'white' }}>
              Applying Filters...
            </Typography>
          </Box>
        </Backdrop>

        <TableContainer sx={{ maxHeight: 500 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell
                    key={column.field}
                    align="left"
                    sx={{
                      backgroundColor: '#c71b27ff',
                      color: 'white',
                      fontFamily: 'Montserrat',
                      fontWeight: 'bold',
                      border: '1px solid #fff',
                      padding: '10px',
                      lineHeight: '1.2',
                      fontSize: '10px',
                      whiteSpace: 'normal',
                      overflow: 'hidden',
                      wordBreak: 'break-word',
                      position: 'relative',
                      width: column.width,
                      minWidth: column.width,
                      maxWidth: column.width,
                    }}
                  >
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      {/* Column name on the left */}
                      <Typography variant="inherit">{column.headerName}</Typography>

                      {/* Icons container on the right */}
                      <Box display="flex" alignItems="center">
                        {/* Sort icon */}
                        <IconButton
                          id={`sort-${column.field}`}
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSortRequest(column.field);
                          }}
                          sx={{
                            color: 'white',
                            p: 0.2,
                            '&:hover': {
                              backgroundColor: alpha('#fff', 0.2),
                            },
                          }}
                        >
                          {sortConfig.key === column.field ? (
                            sortConfig.direction === 'asc' ? (
                              <ArrowUpwardIcon fontSize="small" />
                            ) : (
                              <ArrowDownwardIcon fontSize="small" />
                            )
                          ) : (
                            <ArrowUpwardIcon fontSize="small" sx={{ opacity: 0.5 }} />
                          )}
                        </IconButton>

                        {/* Filter icon */}
                        <ExcelFilter
                          column={column.field}
                          data={filteredData}
                          onFilterChange={handleFilterChange}
                          currentFilters={filters}
                          columnType={column.type}
                        />
                      </Box>
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedData.map((row, index) => (
                <TableRow
                  key={`${row.ID}-${index}`}
                  sx={{
                    backgroundColor:
                      index % 2 === 0 ? 'rgba(255, 224, 224, 0.8)' : 'rgba(224, 255, 255, 0.8)',
                    '&:hover': {
                      backgroundColor:
                        index % 2 === 0 ? 'rgba(255, 224, 224, 0.9)' : 'rgba(224, 255, 255, 0.9)',
                    },
                  }}
                >
                  {columns.map((column) => (
                    <TableCell
                      key={`${column.field}-${row.ID}`}
                      align="left"
                      sx={{
                        fontFamily: 'Montserrat',
                        fontWeight: 'medium',
                        border: '1px solid #ddd',
                        padding: '8px',
                        lineHeight: '1.5',
                        fontSize: '12px',
                        width: column.width,
                        minWidth: column.width,
                        maxWidth: column.width,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {row[column.field] || '-'}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  align="left"
                  sx={{
                    fontFamily: 'Montserrat',
                    fontWeight: 'bold',
                    border: '1px solid #ddd',
                    padding: '8px',
                    lineHeight: '1.5',
                    fontSize: '12px',
                    backgroundColor: '#f5f5f5',
                  }}
                >
                  Total Rows: {enhancedRows.length}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          component="div"
          count={enhancedRows.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      {/* Sort Menu */}
      <Menu
        anchorEl={sortAnchorEl}
        open={Boolean(sortAnchorEl)}
        onClose={() => setSortAnchorEl(null)}
        PaperProps={{
          sx: {
            borderRadius: 1.5,
            boxShadow: theme.shadows[2],
            mt: 0.5,
          },
        }}
      >
        <MenuItem
          onClick={() => applySort(currentSortColumn, 'asc')}
          selected={sortConfig.key === currentSortColumn && sortConfig.direction === 'asc'}
        >
          <Box display="flex" alignItems="center">
            <ArrowUpwardIcon fontSize="small" sx={{ mr: 1 }} />
            Sort Ascending
          </Box>
        </MenuItem>
        <MenuItem
          onClick={() => applySort(currentSortColumn, 'desc')}
          selected={sortConfig.key === currentSortColumn && sortConfig.direction === 'desc'}
        >
          <Box display="flex" alignItems="center">
            <ArrowDownwardIcon fontSize="small" sx={{ mr: 1 }} />
            Sort Descending
          </Box>
        </MenuItem>
      </Menu>
    </Container>
  );
}
