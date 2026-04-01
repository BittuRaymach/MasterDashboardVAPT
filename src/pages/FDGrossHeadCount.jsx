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
import FDCrewTable from "../components/FDGrossHeadCount/FDCrewTable";
import FDCrewDetailsTable from "../components/FDGrossHeadCount/FDCrewDetailsTable";
import Navbar from "../components/Navbar";
import { fetchFdCcHeadCount } from "../app/features/FDCCHeadCount/fdCcHeadCountSlice";
import { useAuth } from "../Context/AuthUtils";
import FDFilters from "../components/FDGrossHeadCount/FDFilters";
import FDSummaryBox from "../components/FDGrossHeadCount/FDSummaryBox";
import FDHeadCountChart from "../components/FDGrossHeadCount/FDHeadCountChart";

// New Releases Table Component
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
          const aDate = new Date(aValue);
          const bDate = new Date(bValue);
          if (isNaN(aDate.getTime())) return 1;
          if (isNaN(bDate.getTime())) return -1;
          return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
        } else {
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
      id: index,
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
                label={`${activeFilterCount} filter${activeFilterCount > 1 ? "s" : ""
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
                            <ArrowUp size={16} />
                          ) : (
                            <ArrowDown size={16} />
                          )
                        ) : (
                          <ArrowUp size={16} style={{ opacity: 0.5 }} />
                        )}
                      </IconButton>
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
                      ? "rgba(245, 247, 250, 0.8)"
                      : "rgba(228, 237, 245, 0.8)",
                  "&:hover": {
                    backgroundColor:
                      index % 2 === 0
                        ? "rgba(245, 247, 250, 0.9)"
                        : "rgba(228, 237, 245, 0.9)",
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

const FDGrossHeadCountNew = () => {
  const dispatch = useDispatch();
  const { data, status } = useSelector((state) => state.fdCcHeadCount);
  const isToastVisible = useRef(false);
  const debounceTimerRef = useRef(null);

  const { loadDate } = useAuth();

  // Extract FD Dashboard last updated date
  const fdDashboardLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "FDDashboard")?.lastupdated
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

  // Extract selected year from date filter
  const selectedYear = useMemo(() => {
    if (filters.date && filters.date.length > 0) {
      const firstDate = filters.date[0]; // Take the first selected date
      const [, year] = firstDate.split(" "); // e.g., "January 2025" -> ["January", "2025"]
      return year;
    }
    // Default to current year if no date filter is selected
    return new Date().getFullYear().toString();
  }, [filters.date]);

  // Handle modal open/close
  const handleOpenNewReleasesModal = () => setOpenNewReleasesModal(true);
  const handleCloseNewReleasesModal = () => setOpenNewReleasesModal(false);

  // Memoize the filter function for tables and summary boxes
  const applyFilters = useCallback((data, filters) => {
    if (!data) return [];

    // Log the selected date filter instead of storing in localStorage
    if (filters?.date && filters.date.length > 0) {
      const StringDate = filters.date.toString();
      setSelectedFilterDate(StringDate);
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
      const matchesDate =
        !filters.date.length ||
        filters.date.includes(
          new Date(item.month_year).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
          })
        );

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
      fut: 0,
      cut: 0,
      expatCut: 0,
      expatLine: 0,
      linePilots: 0,
      foi: 0,
      sfi: 0,
      deputed: 0,
      newReleases: 0,
    };

    for (const item of data) {
      // Check if LineReleaseDate matches the selected month filter
      if (item.LineReleaseDate !== null && item.LineReleaseDate !== "NULL") {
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

      if (item.CrewStatus === "Management") counts.management++;
      else if (["DE", "LTC", "TRI"].includes(item.InstructorType))
        counts.trainer++;
      else if (item.CrewStatus === "FUT") counts.fut++;
      else if (item.CrewStatus === "CUT") counts.cut++;
      else if (item.CrewStatus === "Expat UT") counts.expatCut++;
      else if (item.CrewStatus === "Expat Line Crew") counts.expatLine++;
      else if (item.CrewStatus === "Line Crew") counts.linePilots++;
      else if (item.CrewStatus === "Deputed") counts.deputed++;
      else if (item.CrewStatus === "FOI") counts.foi++;
      else if (item.CrewStatus === "SFI") counts.sfi++;
    }

    return counts;
  }, []);
  // Fetch data effect
  useEffect(() => {
    const fetchData = () => {
      if (status === "idle") {
        dispatch(fetchFdCcHeadCount());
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

  // Update the effect to pass filters to calculateSummaryCounts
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
  }, []);

  // Memoize summary box counts
  const memoizedSummaryCounts = useMemo(
    () => ({
      total: summaryCounts.total || 0,
      excludingDeputedFOI:
        (summaryCounts.total || 0) -
        (summaryCounts.foi + summaryCounts.deputed + summaryCounts.sfi),
      management: summaryCounts.management || 0,
      trainer: summaryCounts.trainer || 0,
      newReleases: summaryCounts.newReleases || 0,
      trainees:
        (summaryCounts.fut || 0) +
        (summaryCounts.cut || 0) +
        (summaryCounts.expatCut || 0),
      linePilots:
        (summaryCounts.linePilots || 0) + (summaryCounts.expatLine || 0),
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
        if (item.LineReleaseDate === null || item.LineReleaseDate === "NULL") {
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

  // Chart data source: Apply all filters except date, then filter by selected year
  const chartDataSource = useMemo(() => {
    if (!data) return [];

    // Create a modified filters object without the date filter
    const chartFilters = {
      ...filters,
      date: [], // Ignore date filter to include all months for the year
    };

    // Apply all filters except date
    return applyFilters(data, chartFilters);

    // Further filter by selected year
    // return filteredData.filter((item) => {
    //   const itemYear = item.month_year.split("-")[0];
    //   return itemYear === selectedYear;
    // });
  }, [data, filters, applyFilters]);

  // Memoize styles
  const styles = useMemo(
    () => ({
      container: {
        padding: 1,
        backgroundColor: "#f0f7ff",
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
        top: 64,
        zIndex: 9,
        background: "#f0f7ff",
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
        color: "#499bea",
        marginRight: 2,
        fontFamily: "Montserrat",
      },
      headerLine: {
        flexGrow: 1,
        height: 3,
        background: "linear-gradient(to right, #499bea, transparent)",
      },
    }),
    []
  );

  return (
    <>
      <Navbar name={"FD Gross Head Count"} loadDate={fdDashboardLastUpdate} />
      <Container maxWidth="xxl" sx={styles.container}>
        <AppBar position="sticky" sx={styles.appBar}>
          <FDFilters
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
            fdDashboardLastUpdate={fdDashboardLastUpdate}
          />
        </AppBar>
        <Box sx={styles.summaryBox}>
          <FDSummaryBox
            title="FD Gross HC"
            count={
              status === "loading" ? (
                <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
              ) : (
                memoizedSummaryCounts.total
              )
            }
            icon={<Users size={20} />}
          />
          <FDSummaryBox
            title="Excl. Deputation"
            count={
              status === "loading" ? (
                <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
              ) : (
                memoizedSummaryCounts.excludingDeputedFOI
              )
            }
            icon={<UserCheck size={20} />}
          />
          <FDSummaryBox
            title="Management"
            count={
              status === "loading" ? (
                <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
              ) : (
                memoizedSummaryCounts.management
              )
            }
            icon={<Star size={20} />}
          />
          <FDSummaryBox
            title="Trainers"
            count={
              status === "loading" ? (
                <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
              ) : (
                memoizedSummaryCounts.trainer
              )
            }
            icon={<UserCheck size={20} />}
          />
          <FDSummaryBox
            title="Trainees"
            count={
              status === "loading" ? (
                <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
              ) : (
                memoizedSummaryCounts.trainees
              )
            }
            icon={<UserPlus size={20} />}
          />
          <FDSummaryBox
            title="Line Pilots"
            count={
              status === "loading" ? (
                <CircularProgress size="30px" sx={{ color: "#e2001a" }} />
              ) : (
                memoizedSummaryCounts.linePilots
              )
            }
            icon={<Users size={20} />}
          />
          <Box onClick={handleOpenNewReleasesModal} sx={{ cursor: "pointer" }}>
            <FDSummaryBox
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

        {/* FD Head Count Chart */}
        <Box sx={{ mt: 3 }}>
          <FDHeadCountChart
            data={chartDataSource}
            selectedYear={selectedYear}
            status={status}
          />
        </Box>

        {/* Crew Data Table */}
        <Box sx={styles.tableSection}>
          <FDCrewTable data={filteredData} status={status} />
        </Box>

        {/* Crew Details Footer Table */}
        <Box sx={styles.tableSection}>
          <FDCrewDetailsTable data={filteredData} status={status} />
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
              fileName={`StatMach_FD_New_Releases_${selectedFilterDate}_${currentDate}`}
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

export default FDGrossHeadCountNew;
