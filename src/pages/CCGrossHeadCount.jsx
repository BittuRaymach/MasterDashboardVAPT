// src/components/CCGrossHeadCount/CCGrossHeadCount.jsx
import {
  Container,
  Typography,
  Box,
  AppBar,
  CircularProgress,
  DialogContent,
  IconButton,
  DialogTitle,
  Dialog,
  Paper,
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
  Backdrop,
  useTheme,
  alpha,
  Chip,
} from "@mui/material";
import {
  X,
  ArrowUp,
  ArrowDown,
  Filter,
  RotateCcw,
  Users,
  UserPlus,
  Star,
  UserCheck,
  Calendar,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { Bounce, toast } from "react-toastify";
import { ExportToExcel } from "../components/ExportComponent";
import ExcelFilter from "../components/ExcelFilter";
import CCFilters from "../components/CCGrossHeadCount/CCFilters";
import CCSummaryBox from "../components/CCGrossHeadCount/CCSummaryBox";
import CCCrewTable from "../components/CCGrossHeadCount/CCCrewTable";
import CCCrewDetailsTable from "../components/CCGrossHeadCount/CCCrewDetailsTable";
import Navbar from "../components/Navbar";
import { fetchCcHeadCount } from "../app/features/CCHeadCount/CcHeadCountSlice";
import { useAuth } from "../Context/AuthUtils";
import CCHeadCountChart from "../components/CCGrossHeadCount/CCHeadCountChart";

// New Releases Table Component (keep the same as before)
const NewReleasesTable = ({ data, status }) => {
  const theme = useTheme();
  const [filters, setFilters] = useState({});
  const [isFiltering, setIsFiltering] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Sorting state
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [currentSortColumn, setCurrentSortColumn] = useState(null);

  // Define columns for New Releases table
  const columns = useMemo(
    () => [
      { field: "ID", headerName: "ID", type: "text", width: 120 },
      { field: "Name", headerName: "Name", type: "text", width: 200 },
      {
        field: "CrewStatus",
        headerName: "CrewStatus",
        type: "text",
        width: 150,
      },
      { field: "RankCode", headerName: "Rank", type: "text", width: 110 },
      { field: "Base", headerName: "Base", type: "text", width: 110 },
      {
        field: "FleetType",
        headerName: "Fleet",
        type: "text",
        width: 110,
      },
      {
        field: "FunctionCode",
        headerName: "FunctionCode",
        type: "text",
        width: 160,
      },
      { field: "employmentStart", headerName: "DOJ", type: "date", width: 110 },
      {
        field: "LicenseNumber",
        headerName: "LicenseNumber",
        type: "text",
        width: 170,
      },
      {
        field: "crewEmail",
        headerName: "Email",
        type: "text",
        width: 280,
      },
      {
        field: "LineReleaseDate",
        headerName: "Line Release Date",
        type: "date",
        width: 200,
      },
    ],
    []
  );

  // Apply filters and sorting to data
  const filteredTableData = useMemo(() => {
    let tableData = data || [];

    // Apply filters
    if (Object.keys(filters).length !== 0) {
      tableData = tableData.filter((row) => {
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
      tableData = [...tableData].sort((a, b) => {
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

    return tableData;
  }, [data, filters, sortConfig, columns]);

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
      LineReleaseDate: row.LineReleaseDate,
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
  const handleSortRequest = useCallback((event, column) => {
    event.stopPropagation();
    setCurrentSortColumn(column);
    setSortAnchorEl(event.currentTarget);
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
  const activeFilterCount = Object.values(filters).filter(
    (filter) => filter
  ).length;

  // Loading state
  if (status === "loading") {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: 400,
        }}
      >
        <CircularProgress />
        <Typography variant="body2" sx={{ ml: 2 }}>
          Loading New Releases...
        </Typography>
      </Box>
    );
  }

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

      {/* Filter Controls */}
      <Box
        sx={{
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#f8fafc",
          borderBottom: "1px solid #e2e8f0",
        }}
      >
        <Box display="flex" alignItems="center">
          {activeFilterCount > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", mr: 2 }}>
              <Chip
                key="filter-chip"
                icon={<Filter size={16} />}
                label={`${activeFilterCount} filter${
                  activeFilterCount > 1 ? "s" : ""
                } applied`}
                color="primary"
                size="small"
                sx={{
                  mr: 1,
                  fontWeight: 500,
                  backgroundColor: "#c71b27ff",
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
                <RotateCcw size={18} />
              </IconButton>
            </Box>
          )}
        </Box>
      </Box>

      <TableContainer sx={{ maxHeight: 500 }}>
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
                    padding: "10px",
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
                            <ArrowUp size={16} />
                          ) : (
                            <ArrowDown size={16} />
                          )
                        ) : (
                          <ArrowUp size={16} style={{ opacity: 0.5 }} />
                        )}
                      </IconButton>

                      {/* Filter icon */}
                      <ExcelFilter
                        column={column.field}
                        data={data}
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
                      ? "rgba(249, 250, 251, 0.8)"
                      : "rgba(241, 245, 249, 0.8)",
                  "&:hover": {
                    backgroundColor:
                      index % 2 === 0
                        ? "rgba(249, 250, 251, 0.9)"
                        : "rgba(241, 245, 249, 0.9)",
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
                      border: "1px solid #e2e8f0",
                      padding: "8px",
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
                  border: "1px solid #e2e8f0",
                  padding: "8px",
                  lineHeight: "1.5",
                  fontSize: "12px",
                  backgroundColor: "#f8fafc",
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
            <ArrowUp size={16} style={{ marginRight: 8 }} />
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
            <ArrowDown size={16} style={{ marginRight: 8 }} />
            Sort Descending
          </Box>
        </MenuItem>
      </Menu>
    </Paper>
  );
};

const CCGrossHeadCount = () => {
  const dispatch = useDispatch();
  const { data, status } = useSelector((state) => state.ccHeadCount);
  const isToastVisible = useRef(false);
  const debounceTimerRef = useRef(null);

  const { loadDate } = useAuth();

  // Extract CC Dashboard last updated date
  const ccDashboardLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "CCDashboard")?.lastupdated
    : undefined;

  // State for filters and summary counts
  const [filters, setFilters] = useState({
    crewId: "",
    rank: [],
    base: [],
    fleet: [],
    designation: [],
    date: [],
  });
  const [filteredData, setFilteredData] = useState([]);
  const [summaryCounts, setSummaryCounts] = useState({});
  const [crewID, setCrewID] = useState({ crewId: "" });
  const currentDate = new Date().toISOString().split("T")[0];

  const [selectedFilterDate, setSelectedFilterDate] = useState([]);

  // State for modal
  const [openNewReleasesModal, setOpenNewReleasesModal] = useState(false);

  // Handle modal open/close
  const handleOpenNewReleasesModal = () => setOpenNewReleasesModal(true);
  const handleCloseNewReleasesModal = () => setOpenNewReleasesModal(false);

  // Fixed: Memoize the filter function with proper date handling
  const applyFilters = useCallback((data, filters) => {
    if (!data) return [];

    // Store selected filter date for display
    if (filters?.date && filters.date.length > 0) {
      const stringDate = filters.date.toString();
      setSelectedFilterDate(stringDate);
    } else {
      setSelectedFilterDate([]);
    }

    return data.filter((item) => {
      const matchesCrewId =
        !filters.crewId || item.ID?.toString().includes(filters.crewId);
      const matchesRank =
        !filters.rank.length || filters.rank.includes(item.RankCode);
      const matchesBase =
        !filters.base.length || filters.base.includes(item.Base);
      const matchesFleet =
        !filters.fleet.length || filters.fleet.includes(item.FleetType);
      const matchesDesignation =
        !filters.designation.length ||
        filters.designation.includes(item.CrewStatus);

      // Fixed: Proper date filtering logic
      const matchesDate =
        !filters.date.length ||
        filters.date.some((filterDate) => {
          // Convert filter date (e.g., "January 2025") to match month_year format (e.g., "2025-01")
          const [monthName, year] = filterDate.split(" ");
          const monthNames = [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ];
          const monthIndex = monthNames.indexOf(monthName);

          if (monthIndex === -1) return false;

          const expectedMonthYear = `${year}-${String(monthIndex + 1).padStart(
            2,
            "0"
          )}`;
          return item.month_year === expectedMonthYear;
        });

      return (
        matchesCrewId &&
        matchesRank &&
        matchesBase &&
        matchesFleet &&
        matchesDesignation &&
        matchesDate
      );
    });
  }, []);

  // Memoize summary count calculation
  const calculateSummaryCounts = useCallback((data, filters) => {
    const counts = {
      total: data.length,
      management: 0,
      trainer: 0,
      trainee: 0,
      lineCabin: 0,
      newReleases: 0,
    };

    for (const item of data) {
      // Check if LineReleaseDate matches the selected month filter
      if (
        item.LineReleaseDate &&
        item.LineReleaseDate !== "NULL" &&
        item.LineReleaseDate !== null &&
        item.LineReleaseDate !== ""
      ) {
        // Parse the date in DD-MM-YYYY format
        const dateParts = item.LineReleaseDate.split("-");
        const day = dateParts[0];
        const month = dateParts[1];
        const year = dateParts[2];

        // Create a Date object with the correct format (YYYY-MM-DD)
        const releaseDate = new Date(`${year}-${month}-${day}`);

        // Format the date to match the filter format (e.g., "January 2025")
        const releaseMonthYear = releaseDate.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
        });

        // Only count if no date filter is selected or if the release date matches the selected filter
        if (!filters.date.length || filters.date.includes(releaseMonthYear)) {
          counts.newReleases++;
        }
      }

      // Proper CrewStatus categorization
      if (item.CrewStatus === "Management") counts.management++;
      else if (item.CrewStatus === "Line Checker") counts.trainer++;
      else if (item.CrewStatus === "UT") counts.trainee++;
      else if (item.CrewStatus === "Line Crew") counts.lineCabin++;
      // Handle any other statuses that might exist
      else counts.lineCabin++; // Default to line cabin for other statuses
    }

    return counts;
  }, []);

  // Fetch data effect
  useEffect(() => {
    const fetchData = () => {
      if (status === "idle") {
        dispatch(fetchCcHeadCount());
        if (!isToastVisible.current) {
          isToastVisible.current = true;
          toast.success("Data refreshed successfully!", {
            position: "top-center",
            autoClose: 1000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            theme: "colored",
            transition: Bounce,
            onClose: () => {
              isToastVisible.current = false;
            },
          });
        }
      }
    };
    fetchData();
    const intervalId = setInterval(fetchData, 1800000);
    return () => clearInterval(intervalId);
  }, [dispatch, status]);

  // Update the useEffect to pass filters to calculateSummaryCounts
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      if (data) {
        const filtered = applyFilters(data, filters);
        setFilteredData(filtered);
        const newSummaryCounts = calculateSummaryCounts(filtered, filters);
        setSummaryCounts(newSummaryCounts);
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [data, filters, applyFilters, calculateSummaryCounts]);

  // Optimized filter change handlers
  const handleFilterChange = useCallback((filterName, value) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
  }, []);

  const handleCrewIdChange = useCallback((event) => {
    const { value } = event.target;
    setCrewID((prev) => ({ ...prev, crewId: value }));
  }, []);

  const handleSearchClick = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      ...crewID,
    }));
  }, [crewID]);

  const handleResetFilters = useCallback(() => {
    setCrewID({ crewId: "" });
    setFilters({
      crewId: "",
      rank: [],
      base: [],
      fleet: [],
      designation: [],
      date: [],
    });
    setSelectedFilterDate([]);
  }, []);

  // Memoize summary box counts
  const memoizedSummaryCounts = useMemo(
    () => ({
      total: summaryCounts.total || 0,
      management: summaryCounts.management || 0,
      trainer: summaryCounts.trainer || 0,
      trainee: summaryCounts.trainee || 0,
      lineCabin: summaryCounts.lineCabin || 0,
      newReleases: summaryCounts.newReleases || 0,
    }),
    [summaryCounts]
  );

  // Define table columns
  const columns = useMemo(
    () => [
      { field: "ID", headerName: "Crew ID", width: 120 },
      { field: "Name", headerName: "Crew Name", width: 280 },
      { field: "CrewStatus", headerName: "Crew Status", width: 120 },
      { field: "RankCode", headerName: "Crew Rank", width: 100 },
      { field: "Base", headerName: "Crew Base", width: 100 },
      { field: "FleetType", headerName: "Fleet Type", width: 100 },
      { field: "FunctionCode", headerName: "Functional Code", width: 140 },
      { field: "doj", headerName: "DOJ", width: 100 },
      { field: "LicenseNumber", headerName: "License Number", width: 140 },
      { field: "crewEmail", headerName: "Crew Email", width: 350 },
      { field: "LineReleaseDate", headerName: "Line ReleaseDate", width: 240 },
    ],
    []
  );

  // Also update the newReleasesData filter to handle the date format correctly
  const newReleasesData = useMemo(
    () =>
      filteredData.filter((item) => {
        if (
          !item.LineReleaseDate ||
          item.LineReleaseDate === "NULL" ||
          item.LineReleaseDate === null ||
          item.LineReleaseDate === ""
        ) {
          return false;
        }

        // If no date filter is selected, include all non-null LineReleaseDate items
        if (!filters.date.length) {
          return true;
        }

        // Parse the date in DD-MM-YYYY format
        const dateParts = item.LineReleaseDate.split("-");
        const day = dateParts[0];
        const month = dateParts[1];
        const year = dateParts[2];

        // Create a Date object with the correct format (YYYY-MM-DD)
        const releaseDate = new Date(`${year}-${month}-${day}`);

        // Format the date to match the filter format (e.g., "January 2025")
        const releaseMonthYear = releaseDate.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
        });

        return filters.date.includes(releaseMonthYear);
      }),
    [filteredData, filters.date]
  );
  const newReleasesRows = useMemo(
    () =>
      [...newReleasesData]
        .sort((a, b) => {
          const dateA = new Date(a.LineReleaseDate);
          const dateB = new Date(b.LineReleaseDate);
          return dateB - dateA;
        })
        .map((row, index) => ({
          id: index,
          ID: row.ID,
          Name: row.Name,
          CrewStatus: row.CrewStatus,
          RankCode: row.RankCode,
          Base: row.Base,
          FleetType: row.FleetType,
          FunctionCode: row.FunctionCode,
          LicenseNumber: row.LicenseNumber,
          doj: row.employmentStart,
          crewEmail: row.crewEmail,
          LineReleaseDate: row.LineReleaseDate,
        })),
    [newReleasesData]
  );

  // FIXED: Chart data source - Apply all filters EXCEPT date filter
  const chartDataSource = useMemo(() => {
    if (!data) return [];

    // Create filters without date for the chart
    const chartFilters = {
      ...filters,
      date: [], // Remove date filter to show all months
    };

    // Apply all filters except date
    return applyFilters(data, chartFilters);
  }, [data, filters, applyFilters]);

  // FIXED: Get available years from data for the chart
  const availableYears = useMemo(() => {
    if (!data) return [new Date().getFullYear().toString()];

    const years = [
      ...new Set(
        data.map((item) => item.month_year?.split("-")[0]).filter(Boolean)
      ),
    ];
    return years.length > 0
      ? years.sort((a, b) => b - a)
      : [new Date().getFullYear().toString()];
  }, [data]);

  // FIXED: Get available months from data for dynamic chart display
  const availableMonthsByYear = useMemo(() => {
    if (!data) return {};

    const monthsByYear = {};
    data.forEach((item) => {
      if (item.month_year) {
        const [year, month] = item.month_year.split("-");
        if (year && month) {
          if (!monthsByYear[year]) {
            monthsByYear[year] = new Set();
          }
          monthsByYear[year].add(item.month_year);
        }
      }
    });

    // Convert Sets to sorted arrays
    Object.keys(monthsByYear).forEach((year) => {
      monthsByYear[year] = Array.from(monthsByYear[year]).sort((a, b) => {
        const [aYear, aMonth] = a.split("-").map(Number);
        const [bYear, bMonth] = b.split("-").map(Number);
        return aYear - bYear || aMonth - bMonth;
      });
    });

    return monthsByYear;
  }, [data]);

  // FIXED: Use the most recent year available for the chart
  const selectedYear = useMemo(() => {
    return availableYears[0] || new Date().getFullYear().toString();
  }, [availableYears]);

  // Memoize styles
  const styles = useMemo(
    () => ({
      container: {
        padding: 1,
        backgroundColor: "#d7eaf7ff",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      },
      appBar: {
        position: "sticky",
        top: 0,
        zIndex: 10,
        background: "transparent",
        backdropFilter: "none",
        boxShadow: "none",
      },
      summaryBox: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 2,
        maxWidth: "100%",
        p: 1,
        position: "sticky",
        top: 64,
        zIndex: 9,
        background: "#d7eaf7ff",
      },
      loadDate: {
        display: "flex",
        justifyContent: "end",
        alignItems: "center",
        marginBottom: 1,
      },
      tableSection: {
        mt: 3,
      },
      tableHeader: {
        display: "flex",
        alignItems: "center",
        marginBottom: 2,
      },
      headerText: {
        fontWeight: "bold",
        color: "#e2001a",
        marginRight: 2,
        fontFamily: "Montserrat",
      },
      headerLine: {
        flexGrow: 1,
        height: 3,
        background: "linear-gradient(to right, #e2001a, transparent)",
      },
    }),
    []
  );

  return (
    <>
      {/* NavBar section */}
      <Navbar name={"CC Gross Head Count"} loadDate={ccDashboardLastUpdate} />

      <Container maxWidth="xxl" sx={styles.container}>
        {/* Filters */}
        <AppBar position="sticky" sx={styles.appBar}>
          <CCFilters
            data={data}
            crewId={filters.crewId}
            selectedRank={filters.rank}
            selectedBase={filters.base}
            selectedFleet={filters.fleet}
            selectedDesignation={filters.designation}
            selectedDate={filters.date}
            onDesignationChange={(value) =>
              handleFilterChange("designation", value)
            }
            onRankChange={(value) => handleFilterChange("rank", value)}
            onBaseChange={(value) => handleFilterChange("base", value)}
            onFleetChange={(value) => handleFilterChange("fleet", value)}
            onDateChange={(value) => handleFilterChange("date", value)}
            onCrewIdChange={handleCrewIdChange}
            onSearchClick={handleSearchClick}
            onResetFilters={handleResetFilters}
            ccDashboardLastUpdate={ccDashboardLastUpdate}
          />

          {/* Summary Boxes */}
          <Box sx={styles.summaryBox}>
            <CCSummaryBox
              title="CC Gross HC"
              count={
                status === "loading" ? (
                  <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
                ) : (
                  memoizedSummaryCounts.total
                )
              }
              icon={<Users size={20} />}
            />
            <CCSummaryBox
              title="Management"
              count={
                status === "loading" ? (
                  <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
                ) : (
                  memoizedSummaryCounts.management
                )
              }
              icon={<UserCheck size={20} />}
            />
            <CCSummaryBox
              title="Trainers"
              count={
                status === "loading" ? (
                  <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
                ) : (
                  memoizedSummaryCounts.trainer
                )
              }
              icon={<Star size={20} />}
            />
            <CCSummaryBox
              title="Trainees"
              count={
                status === "loading" ? (
                  <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
                ) : (
                  memoizedSummaryCounts.trainee
                )
              }
              icon={<UserPlus size={20} />}
            />
            <CCSummaryBox
              title="Line CC"
              count={
                status === "loading" ? (
                  <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
                ) : (
                  memoizedSummaryCounts.lineCabin
                )
              }
              icon={<Users size={20} />}
            />
            <Box
              onClick={handleOpenNewReleasesModal}
              sx={{ cursor: "pointer" }}
            >
              <CCSummaryBox
                title="New Releases"
                count={
                  status === "loading" ? (
                    <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
                  ) : (
                    memoizedSummaryCounts.newReleases
                  )
                }
                icon={<Calendar size={20} />}
              />
            </Box>
          </Box>
        </AppBar>

        {/* CC Head Count Chart */}
        <Box sx={{ mt: 3 }}>
          <CCHeadCountChart
            status={status}
            data={chartDataSource}
            // selectedYear={selectedYear}
            // availableYears={availableYears}
            // availableMonthsByYear={availableMonthsByYear}
          />
        </Box>

        {/* Crew Data Table */}
        <Box sx={styles.tableSection}>
          <CCCrewTable data={filteredData} status={status} />
        </Box>

        {/* Crew Details Footer Table */}
        <Box sx={styles.tableSection}>
          <CCCrewDetailsTable data={filteredData} status={status} />
        </Box>
      </Container>

      <Dialog
        open={openNewReleasesModal}
        onClose={handleCloseNewReleasesModal}
        maxWidth="xxl"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "Montserrat",
            fontWeight: "bold",
            fontSize: 20,
            backgroundColor: "rgba(243, 66, 35, 1)",
            color: "white",
          }}
        >
          Line Releases {selectedFilterDate}
          <Box display="flex" alignItems="center" gap={1}>
            <ExportToExcel
              apiData={newReleasesRows}
              columnDefs={columns}
              fileName={`StatMach_CC_New_Releases_${selectedFilterDate}_${currentDate}`}
            />
            <IconButton
              onClick={handleCloseNewReleasesModal}
              sx={{ color: "white" }}
            >
              <X size={20} />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <NewReleasesTable data={newReleasesData} status={status} />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CCGrossHeadCount;
