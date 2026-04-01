import {
  Card,
  Grid,
  Typography,
  Box,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  Button,
} from '@mui/material';
import AssignmentLateIcon from '@mui/icons-material/AssignmentLate';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CountUp from 'react-countup';
import { useState, useMemo } from 'react';
import { ExportToExcel } from '../ExportComponent';
import { format, parse } from 'date-fns';
import ExcelFilter from '../ExcelFilter'; // Import the ExcelFilter component

const parseDate = (dateString) => {
  try {
    if (!dateString) return null;

    // Handle dd-mm-yyyy format
    if (dateString.includes('-')) {
      return parse(dateString, 'dd-MM-yyyy', new Date());
    }

    return new Date(dateString);
  } catch {
    console.warn(`Invalid date format: ${dateString}`);
    return null;
  }
};

const formatDisplayDate = (dateString) => {
  try {
    if (!dateString) return 'N/A';
    // If date is already in dd-mm-yyyy format, return as is
    if (dateString.match(/^\d{2}-\d{2}-\d{4}$/)) {
      return dateString;
    }
    const date = parseDate(dateString);
    if (!date) return 'Invalid Date';
    return format(date, 'dd-MM-yyyy');
  } catch {
    return dateString; // Return original string if formatting fails
  }
};

const DocumentExpirySummaryCard = ({ filteredData = [], status, statsToggle }) => {
  const [showPercentage] = useState(false);
  const [open, setOpen] = useState(false);
  const [dialogTitle, setDialogTitle] = useState('');
  const [selectedData, setSelectedData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const currentDate = new Date().toISOString().split('T')[0];

  // Calculate counts for expired and not issued documents
  const calculateCounts = () => {
    const expiredLine = { FD: 0, CC: 0, Expat: 0 };
    const expiredUT = { FD: 0, CC: 0, Expat: 0 };
    const notIssuedLine = { FD: 0, CC: 0, Expat: 0 };
    const notIssuedUT = { FD: 0, CC: 0, Expat: 0 };

    filteredData.forEach((item) => {
      const isOperational =
        (statsToggle === 'operational' &&
          (item.DocType === 'ATPL' || item.DocType === 'CPL') &&
          ['NTS_LIC_ME', 'NTS_LIC'].includes(item.CurrentRosterCode)) ||
        (item.DocType === 'IREND' && ['IR_EXP'].includes(item.CurrentRosterCode)) ||
        (item.DocType === 'AEP' &&
          ['AEP_EXPIRE', 'NO_AEP', 'PNAP', 'NAP'].includes(item.CurrentRosterCode)) ||
        (item.DocType === 'FATA' && ['FATA'].includes(item.CurrentRosterCode));

      const isOverall = statsToggle === 'overall';

      if (item.DocStatus === 'Expired') {
        if (isOperational || isOverall) {
          if (item.CrewType === 'FD' && item.CrewStatus === 'Line Crew') expiredLine.FD++;
          if (item.CrewType === 'CC' && item.CrewStatus === 'Line Crew') expiredLine.CC++;
          if (item.CrewType === 'FD' && item.CrewStatus === 'Expat Line Crew') expiredLine.Expat++;

          if (item.CrewType === 'FD' && item.CrewStatus === 'UT') expiredUT.FD++;
          if (item.CrewType === 'CC' && item.CrewStatus === 'UT') expiredUT.CC++;
          if (item.CrewType === 'FD' && item.CrewStatus === 'Expat UT') expiredUT.Expat++;
        }
      }

      if (item.DocStatus === 'Not Issued') {
        if (isOperational || isOverall) {
          if (item.CrewType === 'FD' && item.CrewStatus === 'Line Crew') notIssuedLine.FD++;
          if (item.CrewType === 'CC' && item.CrewStatus === 'Line Crew') notIssuedLine.CC++;
          if (item.CrewType === 'FD' && item.CrewStatus === 'Expat Line Crew')
            notIssuedLine.Expat++;

          if (item.CrewType === 'FD' && item.CrewStatus === 'UT') notIssuedUT.FD++;
          if (item.CrewType === 'CC' && item.CrewStatus === 'UT') notIssuedUT.CC++;
          if (item.CrewType === 'FD' && item.CrewStatus === 'Expat UT') notIssuedUT.Expat++;
        }
      }
    });

    return { expiredLine, expiredUT, notIssuedLine, notIssuedUT };
  };

  const { expiredLine, expiredUT, notIssuedLine, notIssuedUT } = calculateCounts();

  const totalExpired =
    expiredLine.FD +
    expiredLine.CC +
    expiredLine.Expat +
    expiredUT.FD +
    expiredUT.CC +
    expiredUT.Expat;

  const totalNotIssued =
    notIssuedLine.FD +
    notIssuedLine.CC +
    notIssuedLine.Expat +
    notIssuedUT.FD +
    notIssuedUT.CC +
    notIssuedUT.Expat;

  const totalDocuments = totalExpired + totalNotIssued;

  const getPercentage = (count) => {
    return totalDocuments > 0 ? ((count / totalDocuments) * 100).toFixed(2) : 0;
  };

  const handleCountClick = (status) => {
    const selectedItems = filteredData.filter((item) => {
      const isOperational =
        (statsToggle === 'operational' &&
          (item.DocType === 'ATPL' || item.DocType === 'CPL') &&
          ['NTS_LIC_ME', 'NTS_LIC'].includes(item.CurrentRosterCode)) ||
        (item.DocType === 'IREND' && ['IR_EXP'].includes(item.CurrentRosterCode)) ||
        (item.DocType === 'AEP' &&
          ['AEP_EXPIRE', 'NO_AEP', 'PNAP', 'NAP'].includes(item.CurrentRosterCode)) ||
        (item.DocType === 'FATA' && ['FATA'].includes(item.CurrentRosterCode));

      const isOverall = statsToggle === 'overall';

      if (status === 'Expired' && item.DocStatus === 'Expired') {
        if (isOperational || isOverall) {
          return true;
        }
      }

      if (status === 'Not Issued' && item.DocStatus === 'Not Issued') {
        if (isOperational || isOverall) {
          return true;
        }
      }

      return false;
    });

    setSelectedData(selectedItems);
    setDialogTitle(`${status}`);
    setOpen(true);
  };

  // Handle sort request
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Handle filter change
  const handleFilterChange = (column, filter) => {
    setFilters((prev) => ({
      ...prev,
      [column]: filter,
    }));
  };

  // Handle reset filters
  const handleResetFilters = () => {
    setFilters({});
  };

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const columns = [
    { field: 'ID', headerName: 'ID', flex: 1, type: 'string' },
    { field: 'Name', headerName: 'Name', flex: 1.8, type: 'string' },
    { field: 'DocType', headerName: 'Doc Type', flex: 0.7, type: 'string' },
    { field: 'CrewStatus', headerName: 'Crew Status', flex: 1, type: 'string' },
    { field: 'Base', headerName: 'Base', flex: 0.6, type: 'string' },
    { field: 'FleetType', headerName: 'Fleet', flex: 0.7, type: 'string' },
    { field: 'RankCode', headerName: 'Rank', flex: 0.6, type: 'string' },
    { field: 'DOJ', headerName: 'DOJ', flex: 1, type: 'date' },
    { field: 'DocStatus', headerName: 'Doc Status', flex: 1, type: 'string' },
    {
      field: 'CurrentRosterCode',
      headerName: 'Roster Code',
      flex: 1,
      type: 'string',
    },
  ];

  const columnsExpired = [
    ...columns,
    { field: 'DocNo', headerName: 'Doc No.', flex: 1, type: 'string' },
    { field: 'IssueDate', headerName: 'Issue Date', flex: 1, type: 'date' },
    { field: 'RenewalDate', headerName: 'Renewal Date', flex: 1, type: 'date' },
    { field: 'ExpiryDate', headerName: 'Expiry Date', flex: 1, type: 'date' },
    { field: 'Delta', headerName: 'Delta', flex: 0.6, type: 'string' },
  ];

  const columnsNotIssued = columns.filter(
    (col) =>
      col.field !== 'DocNo' &&
      col.field !== 'IssueDate' &&
      col.field !== 'ExpiryDate' &&
      col.field !== 'Delta',
  );

  // Prepare rows for the table
  const rows = useMemo(() => {
    return selectedData.map((row, index) => ({
      id: index,
      ID: row.ID,
      Name: row.Name,
      DocType: row.DocType,
      CrewStatus: row.CrewStatus,
      Base: row.Base,
      FleetType: row.FleetType,
      RankCode: row.RankCode,
      DOJ: formatDisplayDate(row.DOJ),
      DocStatus: row.DocStatus,
      CurrentRosterCode: row.CurrentRosterCode,
      DocNo: row.DocNo,
      IssueDate: formatDisplayDate(row.IssueDate),
      RenewalDate: formatDisplayDate(row.RenewalDate),
      ExpiryDate: formatDisplayDate(row.ExpiryDate),
      Delta: row.Delta,
    }));
  }, [selectedData]);

  // Apply sorting and filtering to the rows
  const processedRows = useMemo(() => {
    let result = [...rows];

    // Apply filters
    Object.entries(filters).forEach(([column, filter]) => {
      if (filter && filter.values && filter.values.length > 0) {
        result = result.filter((row) => filter.values.includes(row[column]));
      }
    });

    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        if (typeof aValue === 'string') {
          return sortConfig.direction === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      });
    }

    return result;
  }, [rows, filters, sortConfig]);

  // Pagination
  const paginatedRows = useMemo(() => {
    return processedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [processedRows, page, rowsPerPage]);

  if (status === 'loading') {
    return (
      <Skeleton
        variant="rectangular"
        animation="wave"
        sx={{
          height: '100%',
          width: '100%',
          borderRadius: 4,
        }}
      />
    );
  }

  return (
    <Card
      sx={{
        padding: 4,
        margin: 'auto',
        borderRadius: 2,
        background: 'linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)',
        maxWidth: '100%',
        alignItems: 'center',
        position: 'relative',
      }}
    >
      <Grid container alignItems="center" spacing={2}>
        {/* Expired Documents Section */}
        <Grid size={{ xs: 12, md: 6 }} container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }} textAlign="center">
            <Box onClick={() => handleCountClick('Expired')}>
              <AssignmentLateIcon sx={{ fontSize: 30, color: '#D32F2F' }} />
              <Typography variant="h6" fontWeight="600" fontFamily="Montserrat" color="#333333">
                Expired Doc/Qual
              </Typography>
              <Typography
                variant="h3"
                fontWeight="700"
                color="#D32F2F"
                fontFamily="Montserrat"
                sx={{
                  background: 'linear-gradient(90deg, #FF8A80, #D32F2F, #B71C1C)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                {showPercentage ? (
                  `${getPercentage(totalExpired)}%`
                ) : (
                  <CountUp start={0} end={totalExpired} duration={1} />
                )}
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }} container spacing={2}>
            {Object.keys(expiredLine).map(
              (type) =>
                expiredLine[type] > 0 && (
                  <Grid size={{ xs: 12 }} key={type}>
                    <Typography color="#555" fontSize="20px" fontFamily="Montserrat">
                      Expired {type} Line:{' '}
                      <Typography
                        component="span"
                        fontWeight="600"
                        fontFamily="Montserrat"
                        color="#333"
                        fontSize="20px"
                      >
                        {showPercentage ? (
                          `${getPercentage(expiredLine[type])}%`
                        ) : (
                          <CountUp start={0} end={expiredLine[type]} duration={1} />
                        )}
                      </Typography>
                    </Typography>
                  </Grid>
                ),
            )}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }} container spacing={2}>
            {Object.keys(expiredUT).map(
              (type) =>
                expiredUT[type] > 0 && (
                  <Grid size={{ xs: 12 }} key={type}>
                    <Typography color="#555" fontSize="20px" fontFamily="Montserrat">
                      Expired {type} UT:{' '}
                      <Typography
                        component="span"
                        fontWeight="600"
                        fontFamily="Montserrat"
                        color="#333"
                        fontSize="20px"
                      >
                        {showPercentage ? (
                          `${getPercentage(expiredUT[type])}%`
                        ) : (
                          <CountUp start={0} end={expiredUT[type]} duration={1} />
                        )}
                      </Typography>
                    </Typography>
                  </Grid>
                ),
            )}
          </Grid>
        </Grid>

        {/* Not Issued Documents Section */}
        <Grid size={{ xs: 12, md: 6 }} container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }} textAlign="center">
            <Box onClick={() => handleCountClick('Not Issued')}>
              <HourglassEmptyIcon sx={{ fontSize: 30, color: '#0288D1' }} />
              <Typography variant="h6" fontWeight="600" fontFamily="Montserrat" color="#333333">
                Doc/Qual Not Issued
              </Typography>
              <Typography
                variant="h3"
                fontWeight="700"
                color="#0288D1"
                fontFamily="Montserrat"
                sx={{
                  background: 'linear-gradient(90deg, #81D4FA, #0288D1, #01579B)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  cursor: 'pointer',
                }}
              >
                {showPercentage ? (
                  `${getPercentage(totalNotIssued)}%`
                ) : (
                  <CountUp start={0} end={totalNotIssued} duration={1} />
                )}
              </Typography>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }} container spacing={2}>
            {Object.keys(notIssuedLine).map(
              (type) =>
                notIssuedLine[type] > 0 && (
                  <Grid size={{ xs: 12 }} key={type}>
                    <Typography color="#555" fontSize="20px" fontFamily="Montserrat">
                      Not Issued {type} Line:{' '}
                      <Typography
                        component="span"
                        fontWeight="600"
                        fontFamily="Montserrat"
                        color="#333"
                        fontSize="20px"
                      >
                        {showPercentage ? (
                          `${getPercentage(notIssuedLine[type])}%`
                        ) : (
                          <CountUp start={0} end={notIssuedLine[type]} duration={1} />
                        )}
                      </Typography>
                    </Typography>
                  </Grid>
                ),
            )}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }} container spacing={2}>
            {Object.keys(notIssuedUT).map(
              (type) =>
                notIssuedUT[type] > 0 && (
                  <Grid size={{ xs: 12 }} key={type}>
                    <Typography color="#555" fontSize="20px" fontFamily="Montserrat">
                      Not Issued {type} UT:{' '}
                      <Typography
                        component="span"
                        fontWeight="600"
                        fontFamily="Montserrat"
                        color="#333"
                        fontSize="20px"
                      >
                        {showPercentage ? (
                          `${getPercentage(notIssuedUT[type])}%`
                        ) : (
                          <CountUp start={0} end={notIssuedUT[type]} duration={1} />
                        )}
                      </Typography>
                    </Typography>
                  </Grid>
                ),
            )}
          </Grid>
        </Grid>
      </Grid>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xxl" fullWidth>
        <DialogTitle textAlign="center" fontFamily="Montserrat" fontWeight="bold" fontSize={20}>
          {dialogTitle}
          <Box flex={1} display="flex" justifyContent="flex-end" alignItems="center" gap={1}>
            {Object.keys(filters).length > 0 && (
              <Button
                variant="outlined"
                size="small"
                onClick={handleResetFilters}
                sx={{
                  textTransform: 'none',
                  fontWeight: 'normal',
                  fontFamily: 'Montserrat',
                  borderColor: '#FF6600',
                  color: '#FF6600',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 102, 0, 0.1)',
                    borderColor: '#FF6600',
                  },
                }}
              >
                Reset Filters
              </Button>
            )}
            <ExportToExcel
              apiData={processedRows}
              columnDefs={dialogTitle === 'Not Issued' ? columnsNotIssued : columnsExpired}
              fileName={`${dialogTitle} Documents ${currentDate}`}
            />
          </Box>
        </DialogTitle>
        <DialogContent>
          <TableContainer sx={{ maxHeight: 500, overflow: 'auto' }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  {(dialogTitle === 'Not Issued' ? columnsNotIssued : columnsExpired).map(
                    (column) => (
                      <TableCell
                        key={column.field}
                        sx={{
                          fontWeight: 'bold',
                          fontFamily: 'Montserrat',
                          backgroundColor: '#c71b27ff',
                          color: 'white',
                          fontSize: '0.7rem',
                          padding: '8px',
                          height: '40px',
                          borderRight: '1px solid #e0e0e0',
                          '&:last-child': { borderRight: 'none' },
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <TableSortLabel
                            active={sortConfig.key === column.field}
                            direction={
                              sortConfig.key === column.field ? sortConfig.direction : 'asc'
                            }
                            onClick={() => handleSort(column.field)}
                            sx={{
                              color: 'white !important',
                              '&.Mui-active': {
                                color: 'white !important',
                              },
                              '&:hover': {
                                color: 'white !important',
                              },
                              '& .MuiTableSortLabel-icon': {
                                color: 'white !important',
                                opacity: 0.5,
                                '&.Mui-active': {
                                  color: 'white !important',
                                  opacity: 1,
                                },
                                '&:hover': {
                                  color: 'white !important',
                                  opacity: 0.8,
                                },
                              },
                            }}
                          >
                            {column.headerName}
                          </TableSortLabel>
                          <ExcelFilter
                            column={column.field}
                            data={rows}
                            onFilterChange={handleFilterChange}
                            currentFilters={filters}
                            columnType={column.type}
                            width={180}
                            maxHeight={300}
                          />
                        </Box>
                      </TableCell>
                    ),
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRows.map((row, index) => (
                  <TableRow
                    key={row.id}
                    sx={{
                      backgroundColor:
                        index % 2 === 0 ? 'rgba(255, 224, 224, 0.8)' : 'rgba(224, 255, 255, 0.8)',
                      height: '30px',
                    }}
                  >
                    {(dialogTitle === 'Not Issued' ? columnsNotIssued : columnsExpired).map(
                      (column) => (
                        <TableCell
                          key={`${row.id}-${column.field}`}
                          sx={{
                            fontFamily: 'Montserrat',
                            fontWeight: 'medium',
                            fontSize: '0.6rem',
                            padding: '4px',
                            borderRight: '1px solid #e0e0e0',
                            borderBottom: '1px solid #e0e0e0',
                            '&:last-child': { borderRight: 'none' },
                          }}
                        >
                          {row[column.field] ?? '(empty)'}
                        </TableCell>
                      ),
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[10, 25, 50, 100]}
            component="div"
            count={processedRows.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ fontFamily: 'Montserrat' }}
          />
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default DocumentExpirySummaryCard;
