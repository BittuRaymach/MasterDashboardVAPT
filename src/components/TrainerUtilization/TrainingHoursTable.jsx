import { useState, useMemo, useCallback } from "react";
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
} from "@mui/material";
import ExportTable from "./ExportTable";
import ExcelFilter from "../ExcelFilter";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

const TrainingHoursTable = ({ filteredData }) => {
  const theme = useTheme();
  const [filters, setFilters] = useState({});
  const filtersData = filteredData.filter((item) => item.DataType === "A");

  // Sorting state
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [currentSortColumn, setCurrentSortColumn] = useState(null);

  // Define column groups
  const columnGroups = useMemo(
    () => [
      { title: "Basic Information", colSpan: 6 },
      { title: "Trg Hours", colSpan: 3 },
      { title: "Non-Trg Hours", colSpan: 3 },
      { title: "Additional Hours", colSpan: 2 },
    ],
    []
  );

  // Define columns with custom widths
  const columns = useMemo(
    () => [
      { field: "ID", headerName: "ID", type: "number", width: 70 },
      { field: "Name", headerName: "Name", type: "text", width: 140 },
      { field: "Base", headerName: "Base", type: "text", width: 80 },
      { field: "FleetType", headerName: "Fleet", type: "text", width: 80 },
      {
        field: "TrainerType",
        headerName: "Trainer Type",
        type: "text",
        width: 120,
      },
      {
        field: "FunctionCode",
        headerName: "Function",
        type: "text",
        width: 100,
      },
      { field: "SIMHours", headerName: "SIM", type: "number", width: 80 },
      { field: "FLTHours", headerName: "FLT", type: "number", width: 80 },
      {
        field: "TotalTrg",
        headerName: "Total Trg",
        type: "number",
        width: 100,
      },
      {
        field: "CrtclHours",
        headerName: "Critical",
        type: "number",
        width: 90,
      },
      {
        field: "NonCrtclHours",
        headerName: "Non-Critical",
        type: "number",
        width: 120,
      },
      {
        field: "TotalNonTrg",
        headerName: "Total Non-Trg",
        type: "number",
        width: 120,
      },
      {
        field: "TotalHours",
        headerName: "Total Hours",
        type: "number",
        width: 110,
      },
      { field: "DH", headerName: "DH", type: "number", width: 70 },
    ],
    []
  );

  // Apply filters and sorting to data
  const filteredTableData = useMemo(() => {
    let data = filtersData;

    // Apply filters
    if (Object.keys(filters).length !== 0) {
      data = data.filter((row) => {
        return Object.entries(filters).every(([column, filter]) => {
          if (!filter) return true;

          if (filter.type === "value") {
            // Value-based filter
            if (filter.values.length === 0) return true;
            return filter.values.includes(row[column]);
          } else if (filter.type === "condition") {
            // Condition-based filter
            const value = row[column];
            const { condition, value1, value2 } = filter;

            switch (condition) {
              case "equals":
                return value == value1;
              case "notEqual":
                return value != value1;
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
  }, [filtersData, filters, sortConfig, columns]);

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

  const handleFilterChange = (column, filter) => {
    setFilters((prev) => ({
      ...prev,
      [column]: filter,
    }));
  };

  const clearAllFilters = () => {
    setFilters({});
  };

  // Count active filters
  const activeFilterCount = Object.values(filters).filter(
    (filter) => filter
  ).length;

  return (
    <Container
      maxWidth={false}
      sx={{
        py: { xs: 1, md: 2 },
        px: { xs: 1 },
        flex: 1,
        display: "flex",
        flexDirection: "column",
        maxWidth: "2000px",
        margin: "0 auto",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        {/* Left side: Title and decorative line */}
        <Box sx={{ display: "flex", alignItems: "center", flex: 1 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: "bold",
              color: "#c71b27ff",
              marginRight: 2,
              fontFamily: "Montserrat",
              whiteSpace: "nowrap",
            }}
          >
            Actual Trainer Utilization
          </Typography>
          <Box
            sx={{
              height: 4,
              width: "100%",
              background:
                "linear-gradient(to right, #c71b27ff 0%, rgba(199, 27, 39, 0.7) 50%, transparent 100%)",
              alignSelf: "center",
            }}
          />
        </Box>

        {/* Right side: Export button and filter indicators */}
        <Box sx={{ display: "flex", alignItems: "center", ml: 2 }}>
          <ExportTable tableData={filteredTableData} />

          {activeFilterCount > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", ml: 2 }}>
              <Chip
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

      <Paper
        sx={{
          p: 0.5,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          minHeight: "550px",
          overflowY: "auto",
          borderRadius: 2,
          boxShadow: theme.shadows[2],
        }}
      >
        <TableContainer sx={{ height: "550px" }}>
          <Table stickyHeader>
            <TableHead>
              {/* Group Header Row */}
              <TableRow>
                {columnGroups.map((group, index) => (
                  <TableCell
                    key={index}
                    align="center"
                    colSpan={group.colSpan}
                    sx={{
                      backgroundColor: "#c71b27ff",
                      color: "white",
                      fontFamily: "Montserrat",
                      fontWeight: "bold",
                      border: "1px solid #fff",
                      padding: "10px",
                      lineHeight: "1.2",
                      fontSize: "14px",
                    }}
                  >
                    {group.title}
                  </TableCell>
                ))}
              </TableRow>

              {/* Column Header Row */}
              <TableRow>
                {columns.map((column) => (
                  <TableCell
                    key={column.field}
                    align="center"
                    sx={{
                      backgroundColor: "#c71b27ff",
                      color: "white",
                      fontFamily: "Montserrat",
                      fontWeight: "bold",
                      border: "1px solid #fff",
                      minWidth: column.width,
                      maxWidth: column.width,
                      width: column.width,
                      padding: "8px",
                      lineHeight: "1.5",
                      fontSize: "12px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      position: "sticky",
                      top: 38,
                      zIndex: 2,
                    }}
                  >
                    <Box
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      {/* Column name on the left */}
                      <Typography variant="inherit" noWrap>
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
                          data={filtersData}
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
              {filteredTableData.map((row, index) => (
                <TableRow
                  key={row.id}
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
                      key={`${column.field}-${row.id}`}
                      align="center"
                      sx={{
                        fontFamily: "Montserrat",
                        fontWeight:
                          column.field === "Name" ||
                          column.field === "TotalTrg" ||
                          column.field === "TotalNonTrg" ||
                          column.field === "TotalHours"
                            ? "bold"
                            : "medium",
                        border: "1px solid #ddd",
                        minWidth: column.width,
                        maxWidth: column.width,
                        width: column.width,
                        padding: "8px",
                        lineHeight: "1.5",
                        fontSize: "12px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        textAlign:
                          column.field === "Name" ||
                          column.field === "FunctionCode"
                            ? "left"
                            : "center",
                        textTransform:
                          column.field === "Name" ? "uppercase" : "none",
                      }}
                    >
                      {row[column.field] || "-"}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 1, textAlign: "right", fontStyle: "italic", mr: 5 }}
        >
          Showing {filteredTableData.length} of {filtersData.length}
        </Typography>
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
    </Container>
  );
};

export default TrainingHoursTable;
