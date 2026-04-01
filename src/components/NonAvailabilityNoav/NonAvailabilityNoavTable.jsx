import { useMemo, useState, useCallback } from "react";
import {
  Box,
  Paper,
  Table,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  IconButton,
  Typography,
  TableContainer,
  Chip,
  Menu,
  alpha,
  MenuItem,
  useTheme,
  Backdrop,
  TableFooter,
  TablePagination,
  CircularProgress,
} from "@mui/material";
import { ExportToExcel } from "../ExportComponent";
import ExcelFilter from "../ExcelFilter";

import ClearAllIcon from "@mui/icons-material/ClearAll";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

const NonAvailabilityNoavTable = ({
  filteredData,
  status,
  isSingleDateSelection,
}) => {
  const currentDate = new Date().toISOString().split("T")[0];

  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({});
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [isFiltering, setIsFiltering] = useState(false);
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [currentSortColumn, setCurrentSortColumn] = useState(null);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

  // Helper to compute column widths conditionally.
  const getColumnWidth = useCallback(
    (field) => {
      if (isSingleDateSelection) {
        switch (field) {
          case "CrewID":
            return 100;
          case "CrewName":
            return 100;
          case "CrewStatus_":
            return 130;
          case "CrewBase":
            return 100;
          case "CrewRank":
            return 100;
          case "Fleet_Type":
            return 100;
          case "Activity_Code":
            return 180;
          case "DutyDesc":
            return 150;
          case "NOAV_Count":
            return 200;
        }
      }

      // Multi-date default widths (wider where useful)
      switch (field) {
        case "CrewID":
          return 70;
        case "CrewName":
          return 150;
        case "CrewStatus_":
          return 80;
        case "CrewBase":
          return 80;
        case "CrewRank":
          return 80;
        case "Fleet_Type":
          return 80;
        case "Activity_Code":
          return 100;
        case "DutyDesc":
          return 100;
        case "NOAV_Count":
          return 100;
      }
    },
    [isSingleDateSelection]
  );

  const columns = useMemo(() => {
    const base = [
      {
        field: "CrewID",
        headerName: "ID",
        type: "text",
        width: getColumnWidth("CrewID"),
      },
      {
        field: "CrewName",
        headerName: "Name",
        type: "text",
        width: getColumnWidth("CrewName"),
      },
      {
        field: "CrewStatus_",
        headerName: "Status",
        type: "text",
        width: getColumnWidth("CrewStatus_"),
      },
      {
        field: "CrewBase",
        headerName: "Base",
        type: "text",
        width: getColumnWidth("CrewBase"),
      },
      {
        field: "CrewRank",
        headerName: "Rank",
        type: "text",
        width: getColumnWidth("CrewRank"),
      },
      {
        field: "Fleet_Type",
        headerName: "Fleet",
        type: "text",
        width: getColumnWidth("Fleet_Type"),
      },
      {
        field: "Activity_Code",
        headerName: "ActivityCode",
        type: "text",
        width: getColumnWidth("Activity_Code"),
      },
      {
        field: "DutyDesc",
        headerName: "DutyDesc",
        type: "text",
        width: getColumnWidth("DutyDesc"),
      },
      {
        field: "NOAV_Count",
        headerName: "NoavCount",
        type: "text",
        width: getColumnWidth("NOAV_Count"),
      },
    ];

    return base;
  }, [getColumnWidth]);

  // Apply filters and sorting to data
  const filteredTableData = useMemo(() => {
    let data = filteredData;

    // Apply filters
    if (Object.keys(filters).length !== 0) {
      data = data.filter((row) => {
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
      data = [...data].sort((a, b) => {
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

    return data;
  }, [filteredData, filters, sortConfig, columns]);

  // Enhance rows with unique IDs
  const enhancedRows = useMemo(() => {
    return filteredTableData.map((row, index) => ({
      id: index + 1,
      CrewID: row.CrewID,
      CrewName: row.CrewName,
      CrewStatus_: row.CrewStatus_,
      CrewBase: row.CrewBase,
      CrewRank: row.CrewRank,
      Fleet_Type: row.Fleet_Type,
      Activity_Code: row.Activity_Code,
      // Duty_Group: row.Duty_Group,
      NOAV_Count: row.NOAV_Count,
      DutyDesc: row.DutyDesc,
    }));
  }, [filteredTableData]);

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

  const activeFilterCount = Object.values(filters).filter(
    (filter) => filter
  ).length;

  return (
    <Box
      sx={{
        boxShadow: 8,
        // height: "50vh",
        height: "auto",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        padding: 1,
        borderRadius: "10px",
      }}
    >
      {status === "loading" ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <CircularProgress
            size={80}
            thickness={5}
            sx={{ color: "#c71b27ff" }}
          />
        </Box>
      ) : enhancedRows.length === 0 ? (
        <Typography
          variant="h6"
          color="textSecondary"
          sx={{
            textAlign: "center",
            fontFamily: "Montserrat",
            alignItems: "center",
          }}
        >
          No Data Available
        </Typography>
      ) : (
        <>
          <Box display="flex" justifyContent="flex-end" mb={1}>
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              width="100%"
            >
              <Typography
                variant="h6"
                sx={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "#c71b27ff",
                  fontFamily: "Montserrat",
                  textAlign: "center",
                }}
              >
                Non Availability List
              </Typography>
              <Box
                sx={{
                  flexGrow: 1,
                  height: 3,
                  background:
                    "linear-gradient(to right, #c71b27ff, transparent)",
                }}
              />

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
                        backgroundColor: alpha(
                          theme.palette.primary.main,
                          0.08
                        ),
                      },
                    }}
                  >
                    <ClearAllIcon fontSize="small" />
                  </IconButton>
                </Box>
              )}

              <Box>
                <ExportToExcel
                  apiData={enhancedRows}
                  columnDefs={columns}
                  fileName={`StatMach_NonAvailabilityNoav Report_${currentDate}`}
                />
              </Box>
            </Box>
          </Box>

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

            <TableContainer sx={{ maxHeight: 450 }}>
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
                          padding: "5px",
                          lineHeight: "1.2",
                          fontSize: "11px",
                          whiteSpace: "normal",
                          overflow: "hidden",
                          wordBreak: "break-word",
                          position: "relative",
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
                          {/* Column name on the left */}
                          <Typography variant="inherit">
                            {column.headerName}
                          </Typography>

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
                          index % 2 === 0
                            ? "rgba(255, 224, 224, 0.8)"
                            : "rgba(224, 255, 255, 0.8)",
                        "&:hover": {
                          backgroundColor:
                            index % 2 === 0
                              ? "rgba(255, 224, 224, 0.9)"
                              : "rgba(224, 255, 255, 0.9)",
                        },
                      }}
                    >
                      {columns.map((column) => (
                        <TableCell
                          key={`${column.field}-${row.ID}`}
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
        </>
      )}
    </Box>
  );
};

export default NonAvailabilityNoavTable;
