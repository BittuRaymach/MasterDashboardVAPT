import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TablePagination, TableSortLabel } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useMemo, useState } from "react";

// Centralized renderCell function to reduce duplication with text wrapping
const renderCell = (params, fallback = "-") => (
  <Box
    sx={{
      fontFamily: "Montserrat",
      textAlign: "center",
      width: "100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      p: 1,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "normal",
      lineHeight: 1.2,
    }}
  >
    {params.value ?? fallback}
  </Box>
);

// Function to generate dynamic columns based on data
const generateColumns = (data) => {
  if (!data || data.length === 0) return [];
  
  // Get all keys from the first data row
  const allKeys = Object.keys(data[0]);
  
  // Fixed columns that should appear first
  const fixedColumns = [
    "ID",
    "Name",
    "CrewType",
    "Rank",
    "Base",
    "Fleet",
    "CrewStatus",
    "RosterType",
  ];
  
  // Extract date columns (keys that are not in fixedColumns)
  const dateColumns = allKeys.filter((key) => !fixedColumns.includes(key));
  
  // Sort date columns by day of month
  dateColumns.sort((a, b) => {
    // Extract day number from date strings like "10th August", "11th August", etc.
    const matchA = a.match(/\d+/);
    const matchB = b.match(/\d+/);
    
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
      flex: 1,
      renderCell: (params) => renderCell(params, field === "ID" ? "0" : "-"),
    })),
    ...dateColumns.map((field) => ({
      field,
      headerName: field,
      minWidth: 150,
      flex: 1,
      renderCell: (params) => renderCell(params, "-"),
    })),
  ];
  
  return columns;
};

const ReportListTable = ({ data, sortModel, onSortModelChange }) => {
  // State for pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Memoize processed data to avoid recomputation
  const processedData = useMemo(
    () =>
      data?.map((row, index) => ({
        ...row,
        uniqueId: row.ID || `${index}-${row.MonthYear || ""}-${row.Name || ""}`,
      })) || [],
    [data]
  );
  
  // Generate dynamic columns based on data
  const columns = useMemo(() => generateColumns(data), [data]);
  
  // Handle sort request
  const handleSortRequest = (field) => {
    const isAsc = sortModel && sortModel[0]?.field === field && sortModel[0]?.sort === "asc";
    const newSortModel = [{ field, sort: isAsc ? "desc" : "asc" }];
    onSortModelChange(newSortModel);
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
  
  // Sort data based on sortModel
  const sortedData = useMemo(() => {
    if (!sortModel || sortModel.length === 0) return processedData;
    
    const { field, sort } = sortModel[0];
    return [...processedData].sort((a, b) => {
      const aValue = a[field];
      const bValue = b[field];
      
      if (aValue < bValue) return sort === "asc" ? -1 : 1;
      if (aValue > bValue) return sort === "asc" ? 1 : -1;
      return 0;
    });
  }, [processedData, sortModel]);
  
  // Paginate data
  const paginatedData = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return sortedData.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedData, page, rowsPerPage]);
  
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          p: 3,
          height: "100%",
          backgroundColor: "#fff",
          borderRadius: 6,
          boxShadow: 1,
          border: "1px solid #e0e0e0",
        }}
      >
        <ErrorOutlineIcon
          sx={{ fontSize: 48, color: "#f87171", mb: 2 }}
          aria-label="No data available"
        />
        <Typography
          variant="body1"
          sx={{
            fontFamily: "Montserrat",
            color: "#4b5563",
            textAlign: "center",
          }}
        >
          No data available. Please select filters and apply to fetch data.
        </Typography>
      </Box>
    );
  }
  
  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        fontFamily: "Montserrat",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#fff",
        borderRadius: 6,
        overflow: "hidden",
        boxShadow: 1,
        border: "1px solid #e0e0e0",
      }}
    >
      <TableContainer component={Paper} sx={{ flex: 1, overflow: "auto" }}>
        <Table stickyHeader aria-label="sticky table" sx={{ borderCollapse: "collapse" }}>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  sx={{
                    fontWeight: 700,
                    fontFamily: "Montserrat",
                    backgroundColor: "#ff4d00",
                    color: "#fff",
                    fontSize: "0.875rem",
                    textAlign: "center",
                    minWidth: column.minWidth,
                    zIndex: 1,
                    border: "1px solid #e0e0e0",
                    borderBottom: "2px solid #e0e0e0",
                  }}
                >
                  <TableSortLabel
                    active={sortModel && sortModel[0]?.field === column.field}
                    direction={sortModel && sortModel[0]?.field === column.field ? sortModel[0]?.sort : "asc"}
                    onClick={() => handleSortRequest(column.field)}
                    sx={{
                      color: "#fff !important",
                      "&.Mui-active": {
                        color: "#fff !important",
                      },
                      "& .MuiTableSortLabel-icon": {
                        color: "#fff !important",
                      },
                    }}
                  >
                    {column.headerName}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row) => (
              <TableRow
                key={row.uniqueId}
                sx={{
                  "&:nth-of-type(odd)": {
                    backgroundColor: "rgba(254, 202, 202, 0.3)",
                  },
                  "&:nth-of-type(even)": {
                    backgroundColor: "rgba(207, 250, 254, 0.3)",
                  },
                  height: "60px",
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.field}
                    sx={{
                      fontFamily: "Montserrat",
                      padding: "6px",
                      whiteSpace: "normal",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      lineHeight: 1.2,
                      fontSize: "0.7rem",
                      textAlign: "center",
                      verticalAlign: "middle",
                      border: "1px solid #e0e0e0",
                    }}
                  >
                    {column.renderCell({ value: row[column.field] })}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50, 100]}
        component="div"
        count={sortedData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          fontFamily: "Montserrat",
          backgroundColor: "#f3f4f6",
          borderTop: "1px solid #e0e0e0",
        }}
      />
    </Box>
  );
};

export default ReportListTable;