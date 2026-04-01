import { useState, useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Paper,
  Typography,
} from '@mui/material';

export const defaultColumns = [
  { field: 'Date',               headerName: 'Date',               width: 110, selectable: true },
  { field: 'FLT No',             headerName: 'FLT No',             width: 100, selectable: true },
  { field: 'Aircraft Regn',      headerName: 'Aircraft Regn',      width: 130, selectable: true },
  { field: 'Sector',             headerName: 'Sector',             width: 110, selectable: true },
  { field: 'Actual Chokes OFF',  headerName: 'Actual Chokes OFF',  width: 160, selectable: true },
  { field: 'TakeOff Time',       headerName: 'TakeOff Time',       width: 150, selectable: true },
  { field: 'Landing Time',       headerName: 'Landing Time',       width: 150, selectable: true },
  { field: 'Actual Chokes ON',   headerName: 'Actual Chokes ON',   width: 150, selectable: true },
  { field: 'Block Time',         headerName: 'Block Time',         width: 110, selectable: true },
  { field: 'Flight Leg Status',  headerName: 'Flight Leg Status',  width: 140, selectable: true }, // now selectable
];

export const DEFAULT_VISIBLE_COLUMNS = defaultColumns
  .filter((col) => col.selectable)
  .map((col) => col.field);

const ReportListTable = ({ data, sortModel, onSortModelChange }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const handleSort = (field) => {
    const isAsc = sortModel[0]?.field === field && sortModel[0]?.sort === 'asc';
    onSortModelChange([{ field, sort: isAsc ? 'desc' : 'asc' }]);
  };

  const sortedData = useMemo(() => {
    let result = [...data];
    if (sortModel.length > 0) {
      const { field, sort } = sortModel[0];
      result.sort((a, b) => {
        const aVal = a[field] ?? '';
        const bVal = b[field] ?? '';
        return sort === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      });
    }
    return result;
  }, [data, sortModel]);

  const paginatedData = sortedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  if (!data?.length) {
    return (
      <Box sx={{ p: 5, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          No data to display
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <TableContainer component={Paper} sx={{ flex: 1, overflow: 'auto' }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {defaultColumns.map((col) => (
                <TableCell
                  key={col.field}
                  sx={{
                    minWidth: col.width,
                    bgcolor: '#0097A7',
                    color: 'white',
                    fontWeight: 'bold',
                  }}
                >
                  <TableSortLabel
                    active={sortModel[0]?.field === col.field}
                    direction={sortModel[0]?.field === col.field ? sortModel[0].sort : 'asc'}
                    onClick={() => handleSort(col.field)}
                    sx={{ color: 'white !important' }}
                  >
                    {col.headerName}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row, idx) => (
              <TableRow
                key={idx}
                sx={{
                  bgcolor: idx % 2 === 0 ? '#f9f9f9' : 'white',
                  '&:hover': { bgcolor: '#f0f8ff' },
                }}
              >
                {defaultColumns.map((col) => (
                  <TableCell key={col.field}>
                    {row[col.field] || '—'}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[10, 20, 50, 100]}
        component="div"
        count={data.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
      />
    </Box>
  );
};

export default ReportListTable;