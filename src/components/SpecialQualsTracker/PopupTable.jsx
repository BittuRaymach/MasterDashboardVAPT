import { useState, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableFooter,
  Menu,
  MenuItem,
  IconButton,
  Backdrop,
  useTheme,
  alpha,
  Chip,
} from "@mui/material";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import ExcelFilter from "../ExcelFilter";

const PopupTable = ({
  data,
  columns,
  onFilterChange,
  onSortChange,
  filters,
  sortConfig,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}) => {
  const theme = useTheme();
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [currentSortColumn, setCurrentSortColumn] = useState(null);
  const [isFiltering, setIsFiltering] = useState(false);

  // Handle sort request
  const handleSortRequest = useCallback((event, column) => {
    event.stopPropagation();
    setCurrentSortColumn(column);
    setSortAnchorEl(event.currentTarget);
  }, []);

  // Apply sorting
  const applySort = useCallback(
    (column, direction) => {
      onSortChange(column, direction);
      setSortAnchorEl(null);
    },
    [onSortChange]
  );

  // Debounced filter handler
  const handleFilterChange = useCallback(
    (column, filter) => {
      setIsFiltering(true);
      setTimeout(() => {
        onFilterChange(column, filter);
        setIsFiltering(false);
      }, 100);
    },
    [onFilterChange]
  );

  // Clear all filters
  const clearAllFilters = useCallback(() => {
    setIsFiltering(true);
    setTimeout(() => {
      onFilterChange(null, null);
      setIsFiltering(false);
    }, 100);
  }, [onFilterChange]);

  // Count active filters
  const activeFilterCount = Object.values(filters).filter(
    (filter) => filter
  ).length;

  // Process data: apply filters and sorting
  const processedData = useMemo(() => {
    let result = [...data];

    // Apply filters
    if (Object.keys(filters).length > 0) {
      result = result.filter((row) => {
        return Object.entries(filters).every(([column, filter]) => {
          if (!filter) return true;

          if (filter.type === "value") {
            if (filter.values.length === 0) return true;
            return filter.values.includes(row[column]);
          } else if (filter.type === "condition") {
            const value = row[column];
            const { condition, value1, value2 } = filter;

            // Handle null/undefined values
            if (value === null || value === undefined) return false;

            switch (condition) {
              case "equals":
                return String(value) === String(value1);
              case "notEqual":
                return String(value) !== String(value1);
              case "greaterThan":
                return Number(value) > Number(value1);
              case "greaterThanOrEqual":
                return Number(value) >= Number(value1);
              case "lessThan":
                return Number(value) < Number(value1);
              case "lessThanOrEqual":
                return Number(value) <= Number(value1);
              case "between":
                return (
                  Number(value) >= Number(value1) &&
                  Number(value) <= Number(value2)
                );
              case "contains":
                return String(value)
                  .toLowerCase()
                  .includes(String(value1).toLowerCase());
              case "doesNotContain":
                return !String(value)
                  .toLowerCase()
                  .includes(String(value1).toLowerCase());
              case "beginsWith":
                return String(value)
                  .toLowerCase()
                  .startsWith(String(value1).toLowerCase());
              case "endsWith":
                return String(value)
                  .toLowerCase()
                  .endsWith(String(value1).toLowerCase());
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
      result.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        // Handle null/undefined values
        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        // Determine column type for proper sorting
        const column = columns.find((col) => col.field === sortConfig.key);
        const columnType = column ? column.type : "text";

        if (columnType === "number") {
          const aNum = Number(aValue);
          const bNum = Number(bValue);
          return sortConfig.direction === "asc" ? aNum - bNum : bNum - aNum;
        } else if (columnType === "date") {
          // Handle date sorting properly
          const aDate = new Date(aValue);
          const bDate = new Date(bValue);

          // Check if dates are valid
          if (isNaN(aDate.getTime())) return 1;
          if (isNaN(bDate.getTime())) return -1;

          return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
        } else {
          // String comparison
          const aStr = String(aValue).toLowerCase();
          const bStr = String(bValue).toLowerCase();
          if (aStr < bStr) return sortConfig.direction === "asc" ? -1 : 1;
          if (aStr > bStr) return sortConfig.direction === "asc" ? 1 : -1;
          return 0;
        }
      });
    }

    return result;
  }, [data, filters, sortConfig, columns]);

  // Prepare rows with unique id
  const enhancedRows = useMemo(() => {
    return processedData.map((row, index) => ({
      id: index,
      ...row,
    }));
  }, [processedData]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return enhancedRows.slice(startIndex, startIndex + rowsPerPage);
  }, [enhancedRows, page, rowsPerPage]);

  return (
    <Paper
      sx={{
        overflow: "hidden",
        borderRadius: 2,
        boxShadow: theme.shadows[2],
        position: "relative",
      }}
    >
      {/* Loading Backdrop for Filtering */}
      <Backdrop
        sx={{
          color: "#fff",
          zIndex: (theme) => theme.zIndex.drawer + 1,
          position: "absolute",
          borderRadius: "8px",
        }}
        open={isFiltering}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <CircularProgress color="inherit" />
          <Typography variant="body2" sx={{ mt: 1, color: "white" }}>
            Applying Filters...
          </Typography>
        </Box>
      </Backdrop>

      {/* Export Button and Filter Controls */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box display="flex" alignItems="center">
          {activeFilterCount > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", mr: 2 }}>
              <Chip
                key="filter-chip"
                icon={<FilterAltIcon fontSize="small" />}
                label={`${activeFilterCount} filter${
                  activeFilterCount > 1 ? "s" : ""
                } applied`}
                color="primary"
                size="small"
                sx={{
                  mr: 1,
                  fontWeight: 500,
                  "& .MuiChip-label": {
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
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                  },
                }}
              >
                <ClearAllIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        </Box>
      </Box>

      <TableContainer sx={{ maxHeight: 400 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  align="left"
                  sx={{
                    backgroundColor: "#c71b27ff",
                    color: "white",
                    fontFamily: "Montserrat",
                    fontWeight: "bold",
                    border: "1px solid #fff",
                    padding: "8px",
                    lineHeight: "1.2",
                    fontSize: "11px",
                    whiteSpace: "normal",
                    overflow: "hidden",
                    wordBreak: "break-word",
                    position: "sticky",
                    width: column.width,
                    minWidth: column.width,
                    maxWidth: column.width,
                  }}
                >
                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Typography variant="inherit">
                      {column.headerName}
                    </Typography>
                    <Box display="flex" alignItems="center">
                      <IconButton
                        size="small"
                        onClick={(e) => handleSortRequest(e, column.field)}
                        sx={{
                          color: "white",
                          p: 0.2,
                          "&:hover": {
                            backgroundColor: alpha("#fff", 0.2),
                          },
                        }}
                      >
                        {sortConfig.key === column.field ? (
                          sortConfig.direction === "asc" ? (
                            <ArrowUpwardIcon fontSize="small" />
                          ) : (
                            <ArrowDownwardIcon fontSize="small" />
                          )
                        ) : (
                          <ArrowUpwardIcon
                            fontSize="small"
                            sx={{ opacity: 0.5 }}
                          />
                        )}
                      </IconButton>
                      <ExcelFilter
                        column={column.field}
                        data={data} // Pass original data for filter options
                        onFilterChange={handleFilterChange}
                        currentFilters={filters}
                        columnType={column.type || "auto"}
                      />
                    </Box>
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row) => (
              <TableRow
                key={row.id}
                sx={{
                  backgroundColor:
                    row.id % 2 === 0
                      ? alpha(theme.palette.primary.main, 0.05)
                      : "transparent",
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={`${column.field}-${row.id}`}
                    align="left"
                    sx={{
                      fontFamily: "Montserrat",
                      fontWeight: "medium",
                      border: "1px solid #ddd",
                      padding: "4px",
                      lineHeight: "1.5",
                      fontSize: "12px",
                      width: column.width,
                      minWidth: column.width,
                      maxWidth: column.width,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {row[column.field] || "-"}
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
                  fontFamily: "Montserrat",
                  fontWeight: "bold",
                  border: "1px solid #ddd",
                  padding: "8px",
                  lineHeight: "1.5",
                  fontSize: "12px",
                  backgroundColor: "#f5f5f5",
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
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />

      {/* Sort Menu */}
      <Menu
        anchorEl={sortAnchorEl}
        open={Boolean(sortAnchorEl)}
        onClose={() => setSortAnchorEl(null)}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        PaperProps={{
          sx: {
            borderRadius: 1.5,
            boxShadow: theme.shadows[2],
            mt: 0.5,
          },
        }}
      >
        <MenuItem
          onClick={() => applySort(currentSortColumn, "asc")}
          selected={
            sortConfig.key === currentSortColumn &&
            sortConfig.direction === "asc"
          }
        >
          <Box display="flex" alignItems="center">
            <ArrowUpwardIcon fontSize="small" sx={{ mr: 1 }} />
            Sort Ascending
          </Box>
        </MenuItem>
        <MenuItem
          onClick={() => applySort(currentSortColumn, "desc")}
          selected={
            sortConfig.key === currentSortColumn &&
            sortConfig.direction === "desc"
          }
        >
          <Box display="flex" alignItems="center">
            <ArrowDownwardIcon fontSize="small" sx={{ mr: 1 }} />
            Sort Descending
          </Box>
        </MenuItem>
      </Menu>
    </Paper>
  );
};


export default PopupTable;