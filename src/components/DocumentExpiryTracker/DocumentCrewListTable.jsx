import { useState, useMemo, useCallback } from 'react';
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
  Chip,
  IconButton,
  useTheme,
  alpha,
  TablePagination,
  TableFooter,
  CircularProgress,
  Backdrop,
  Menu,
  MenuItem,
} from '@mui/material';
import { ExportToExcel } from '../ExportComponent';
import AirplaneLoader from '../Loader/AirplaneLoader';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ExcelFilter from '../ExcelFilter';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

const DocumentCrewListTable = ({ filteredData, status }) => {
  const theme = useTheme();
  const [filters, setFilters] = useState({});
  const currentDate = new Date().toISOString().split('T')[0];
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isFiltering, setIsFiltering] = useState(false);

  // Sorting state
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: 'asc',
  });
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [currentSortColumn, setCurrentSortColumn] = useState(null);

  // Get the crew type from the first row
  const crewType = filteredData.length > 0 ? filteredData[0].CrewType : null;

  // Base columns that are always shown with custom widths
  const baseColumns = useMemo(
    () => [
      { field: 'ID', headerName: 'ID', type: 'text', width: 80 },
      { field: 'Name', headerName: 'Name', type: 'text', width: 150 },
      { field: 'DocType', headerName: 'Doc/Qual Type', type: 'text', width: 120 },
      { field: 'DocStatus', headerName: 'Doc/Qual Status', type: 'text', width: 120 },
      { field: 'CrewStatus', headerName: 'Crew Status', type: 'text', width: 100 },
      { field: 'Base', headerName: 'Base', type: 'text', width: 100 },
      { field: 'IssueDate', headerName: 'Issue Date', type: 'date', width: 100 },
      { field: 'RenewalDate', headerName: 'Renewal Date', type: 'date', width: 110 },
      { field: 'ExpiryDate', headerName: 'Expiry Date', type: 'date', width: 100 },
      { field: 'DocNo', headerName: 'Doc/Qual No.', type: 'text', width: 120 },
      { field: 'FleetType', headerName: 'Fleet', type: 'text', width: 100 },
      { field: 'RankCode', headerName: 'Rank', type: 'text', width: 100 },
      { field: 'DOJ', headerName: 'DOJ', type: 'date', width: 100 },
      { field: 'Delta', headerName: 'Delta', type: 'number', width: 100 },
      { field: 'CurrentRosterCode', headerName: 'Roster Code', type: 'text', width: 120 },
    ],
    [],
  );

  // Hide License Number and SimDoneDate columns for CC crew type
  const columns = useMemo(
    () =>
      crewType === 'CC'
        ? baseColumns.filter((col) => col.field !== 'LicenseNumber' && col.field !== 'SimDoneDate')
        : baseColumns,
    [crewType, baseColumns],
  );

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

  // Debounced filter application with sorting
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
          const aDate = new Date(aValue);
          const bDate = new Date(bValue);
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

  // Paginated data
  const paginatedData = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredTableData.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredTableData, page, rowsPerPage]);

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

  if (status === 'loading') {
    return <AirplaneLoader message="Loading Document Expiry Data..." />;
  }

  return (
    <Box
      sx={{
        background: 'linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)',
        borderRadius: '8px',
        boxShadow: 1,
        padding: 2,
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

      <Box display="flex" alignItems="center" marginBottom={2}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 'bold',
            color: '#c71b27ff',
            marginRight: 2,
            fontFamily: 'Montserrat',
          }}
        >
          Crew List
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
                key="filter-chip" // Added key prop directly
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
            apiData={filteredTableData}
            columnDefs={columns}
            fileName={`StatMach_Doc/Qual_Expiry_Crew_List_${currentDate}`}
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
        {isFiltering && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(255, 255, 255, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
            }}
          >
            <CircularProgress size={24} />
          </Box>
        )}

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
                  Total Rows: {filteredTableData.length}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          component="div"
          count={filteredTableData.length}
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
    </Box>
  );
};

export default DocumentCrewListTable;
