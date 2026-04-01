import {
  Container,
  Grid,
  Box,
  Typography,
  Paper,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  AppBar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  Button,
} from "@mui/material";
import { useEffect, useMemo, useState, useCallback } from "react";
import Navbar from "../components/Navbar";
import ActualCrewHoursFilters from "../components/ActualCrewHours/ActualCrewHoursFilters";
import ReactApexChart from "react-apexcharts";
import { fetchActualCrewHours } from "../app/features/ActualCrewHours/ActualCrewHoursSlice";
import AirplaneLoader from "../components/Loader/AirplaneLoader";
import CloseIcon from "@mui/icons-material/Close";
import { AccessTime, CheckCircle, Warning } from "@mui/icons-material";
import FairnessCharts from "../components/ActualCrewHours/FairnessChart";
import { useAuth } from "../Context/AuthUtils";
// import ExcelFilter from "../components/ExcelFilter";
import { useDispatch } from "react-redux";
import { ExportToExcel } from "../components/ActualCrewHours/ExportToExcel";

const TableSkeleton = () => (
  <Box sx={{ width: "100%", height: "100%", overflow: "hidden" }}>
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      width="100%"
      mb={3}
    >
      <Skeleton variant="text" width={250} height={45} />
      <Box sx={{ flexGrow: 1, mx: 2 }}>
        <Skeleton variant="text" height={30} />
      </Box>
      <Skeleton
        variant="rectangular"
        width={120}
        height={35}
        sx={{ borderRadius: 1 }}
      />
    </Box>
    <Box sx={{ height: "calc(100% - 80px)", overflowY: "auto" }}>
      <Box sx={{ display: "flex", mb: 1 }}>
        {Array.from({ length: 18 }).map((_, index) => (
          <Skeleton
            key={index}
            variant="rectangular"
            width={`${100 / 18}%`}
            height={52}
            sx={{ mx: 0.5, borderRadius: 1 }}
          />
        ))}
      </Box>
      {Array.from({ length: 8 }).map((_, rowIndex) => (
        <Box key={rowIndex} sx={{ display: "flex", mb: 1 }}>
          {Array.from({ length: 18 }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              variant="text"
              width={`${100 / 18}%`}
              height={40}
              sx={{ mx: 0.5 }}
            />
          ))}
        </Box>
      ))}
    </Box>
  </Box>
);

const ActualCrewHours = () => {
  const [loading, setLoading] = useState(true);
  const [fairnessData, setFairnessData] = useState(null);
  const [fairnessFilteredData, setFairnessFilteredData] = useState(null);
  const [crewCrewList, setCrewList] = useState(null);
  const [crewListFilteredData, setCrewListFilteredData] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogTitle, setDialogTitle] = useState("");
  const [dialogData, setDialogData] = useState([]);
  const [sortConfig, setSortConfig] = useState({
    key: "Actualized_Total",
    direction: "desc",
  });
  const [dialogSortConfig, setDialogSortConfig] = useState({
    key: "Actualized_Total",
    direction: "desc",
  });
  const [filters, setFilters] = useState({});
  const [dialogFilters, setDialogFilters] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const currentDate = new Date().toISOString().split("T")[0];
  const dispatch = useDispatch();
  const { loadDate } = useAuth();
  const ActualHourLastUpdate = Array.isArray(loadDate)
    ? loadDate.find((item) => item.Dashboard === "ActualHourDashboard")
        ?.lastupdated
    : undefined;

  useEffect(() => {
    const fetchData = () => {
      setLoading(true);
      Promise.all([
        dispatch(fetchActualCrewHours("Fairness")).unwrap(),
        dispatch(fetchActualCrewHours("CrewList")).unwrap(),
      ])
        .then(([Fairness, CrewList]) => {
          setFairnessData(Fairness);
          setCrewList(CrewList);
          const currentDate = new Date();
          const currentMonthYear = currentDate.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
          });
          const filteredFairnessData = Fairness.filter((item) => {
            return item.CrewType === "FD";
          });
          const filteredCrewList = CrewList.filter((item) => {
            const itemDate = new Date(item.MonthYear).toLocaleDateString(
              "en-US",
              { year: "numeric", month: "long" },
            );
            return itemDate === currentMonthYear && item.CrewType === "FD";
          });
          setFairnessFilteredData(filteredFairnessData);
          setCrewListFilteredData(filteredCrewList);
        })
        .catch((error) => {
          console.error("Error fetching data: ", error);
        })
        .finally(() => {
          setLoading(false);
        });
    };
    fetchData();
    const intervalId = setInterval(fetchData, 1800000);
    return () => clearInterval(intervalId);
  }, [dispatch]);

  const handleFilterChange = (newFilters) => {
    if (!fairnessData || !crewCrewList) return;

    const currentDate = new Date();
    const currentMonthYear = currentDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
    const monthFilter =
      newFilters.monthYear.length > 0
        ? newFilters.monthYear
        : [currentMonthYear];

    const filteredFairness = fairnessData.filter((item) => {
      // Crew ID filter - added
      if (newFilters.crewId?.trim()) {
        const search = newFilters.crewId.trim().toLowerCase();
        const idStr = String(item.ID ?? "").toLowerCase();
        if (!idStr.includes(search)) return false;
      }

      if (
        newFilters.crewType.length > 0 &&
        !newFilters.crewType.includes(item.CrewType)
      )
        return false;
      if (
        newFilters.rank.length > 0 &&
        !newFilters.rank.includes(item.CrewRank)
      )
        return false;
      if (
        newFilters.base.length > 0 &&
        !newFilters.base.includes(item.CrewBase)
      )
        return false;
      if (newFilters.fleet.length > 0) {
        if (
          newFilters.crewType.includes("CC") ||
          newFilters.rank.some((r) => ["CC", "SCC"].includes(r))
        ) {
          if (!newFilters.fleet.includes("Cabin Crew(All Fleet)")) return false;
        } else {
          if (!newFilters.fleet.includes(item.FleetType)) return false;
        }
      }
      if (
        newFilters.crewStatus.length > 0 &&
        !newFilters.crewStatus.includes(item.CrewStatus)
      )
        return false;
      return true;
    });

    const filteredCrewList = crewCrewList
      ? crewCrewList.filter((item) => {
          const formattedDate = new Date(item.MonthYear).toLocaleDateString(
            "en-US",
            {
              year: "numeric",
              month: "long",
            },
          );
          if (!monthFilter.includes(formattedDate)) return false;

          // Crew ID filter - added
          if (newFilters.crewId?.trim()) {
            const search = newFilters.crewId.trim().toLowerCase();
            const idStr = String(item.ID ?? "").toLowerCase();
            if (!idStr.includes(search)) return false;
          }

          if (
            newFilters.crewType.length > 0 &&
            !newFilters.crewType.includes(item.CrewType)
          )
            return false;
          if (
            newFilters.rank.length > 0 &&
            !newFilters.rank.includes(item.CrewRank)
          )
            return false;
          if (
            newFilters.base.length > 0 &&
            !newFilters.base.includes(item.CrewBase)
          )
            return false;
          if (newFilters.fleet.length > 0) {
            if (
              newFilters.crewType.includes("CC") ||
              newFilters.rank.some((r) => ["CC", "SCC"].includes(r))
            ) {
              if (!newFilters.fleet.includes("Cabin Crew(All Fleet)"))
                return false;
            } else {
              if (!newFilters.fleet.includes(item.FleetType)) return false;
            }
          }
          if (
            newFilters.crewStatus.length > 0 &&
            !newFilters.crewStatus.includes(item.CrewStatus)
          )
            return false;
          if (newFilters.varianceRange) {
            const variance = parseFloat(item.Variance);
            if (
              variance < newFilters.varianceRange[0] ||
              variance > newFilters.varianceRange[1]
            ) {
              return false;
            }
          }
          return true;
        })
      : [];

    setFairnessFilteredData(filteredFairness);
    setCrewListFilteredData(filteredCrewList);
  };

  const handleTableFilterChange = useCallback((column, filter) => {
    setFilters((prev) => ({
      ...prev,
      [column]: filter,
    }));
  }, []);

  const handleDialogFilterChange = useCallback((column, filter) => {
    setDialogFilters((prev) => ({
      ...prev,
      [column]: filter,
    }));
  }, []);

  const handleResetFilters = () => {
    setFilters({});
    setPage(0);
  };

  const handleResetDialogFilters = () => {
    setDialogFilters({});
  };

  const applyFilters = useCallback((data, filters) => {
    if (!data) return [];
    return data.filter((item) => {
      return Object.entries(filters).every(([column, filter]) => {
        if (!filter) return true;
        const value = item[column];
        if (filter.type === "value" && filter.values) {
          return filter.values.includes(value);
        }
        if (filter.type === "condition") {
          const { condition, value1, value2 } = filter;
          const numValue = parseFloat(value);
          const numValue1 = parseFloat(value1);
          const numValue2 = parseFloat(value2);
          switch (condition) {
            case "equals":
              return value === value1;
            case "notEqual":
              return value !== value1;
            case "greaterThan":
              return numValue > numValue1;
            case "greaterThanOrEqual":
              return numValue >= numValue1;
            case "lessThan":
              return numValue < numValue1;
            case "lessThanOrEqual":
              return numValue <= numValue1;
            case "between":
              return numValue >= numValue1 && numValue <= numValue2;
            case "contains":
              return String(value).toLowerCase().includes(value1.toLowerCase());
            case "doesNotContain":
              return !String(value)
                .toLowerCase()
                .includes(value1.toLowerCase());
            case "beginsWith":
              return String(value)
                .toLowerCase()
                .startsWith(value1.toLowerCase());
            case "endsWith":
              return String(value).toLowerCase().endsWith(value1.toLowerCase());
            default:
              return true;
          }
        }
        return true;
      });
    });
  }, []);

  const statistics = useMemo(() => {
    if (!crewListFilteredData) {
      return {
        publishedHeadCount: 0,
        actualCrewHoursCount: 0,
        varianceHoursCount: 0,
      };
    }
    const formatNumber = (num) => {
      return Math.round(num).toLocaleString("en-IN", {
        minimumFractionDigits: 0,
      });
    };
    const totalPublishedHours = crewListFilteredData.reduce((sum, item) => {
      return sum + (parseFloat(item.Published_Total) || 0);
    }, 0);
    const totalActualHours = crewListFilteredData.reduce((sum, item) => {
      return sum + (parseFloat(item.Actualized_Total) || 0);
    }, 0);
    const varianceHoursCount =  totalActualHours - totalPublishedHours;
    return {
      publishedHeadCount: formatNumber(totalPublishedHours),
      actualCrewHoursCount: formatNumber(totalActualHours),
      varianceHoursCount: formatNumber(varianceHoursCount),
    };
  }, [crewListFilteredData]);

  const processHoursDistribution = useMemo(() => {
    if (!crewListFilteredData) return Array(10).fill(0);
    const hourRanges = [
      { min: 0, max: 10 },
      { min: 10, max: 20 },
      { min: 20, max: 30 },
      { min: 30, max: 40 },
      { min: 40, max: 50 },
      { min: 50, max: 60 },
      { min: 60, max: 70 },
      { min: 70, max: 80 },
      { min: 80, max: 90 },
      { min: 90, max: Infinity },
    ];
    const distribution = hourRanges.map((range) => {
      return crewListFilteredData.filter((item) => {
        const actualHours = parseFloat(item.Actualized_Total);
        return actualHours >= range.min && actualHours < range.max;
      }).length;
    });
    return distribution;
  }, [crewListFilteredData]);

  const calculatePercentages = useMemo(() => {
    const total = processHoursDistribution.reduce(
      (sum, value) => sum + value,
      0,
    );
    if (total === 0) return Array(10).fill(0);
    return processHoursDistribution.map((value) =>
      Number(((value / total) * 100).toFixed(1)),
    );
  }, [processHoursDistribution]);

  const chartOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
      zoom: { enabled: false },
      events: {
        click: function (event, chartContext, config) {
          if (config.dataPointIndex !== undefined) {
            const hourRanges = [
              { min: 0, max: 10 },
              { min: 10, max: 20 },
              { min: 20, max: 30 },
              { min: 30, max: 40 },
              { min: 40, max: 50 },
              { min: 50, max: 60 },
              { min: 60, max: 70 },
              { min: 70, max: 80 },
              { min: 80, max: 90 },
              { min: 90, max: Infinity },
            ];
            const selectedRange = hourRanges[config.dataPointIndex];
            const filteredData = crewListFilteredData.filter((item) => {
              const actualHours = parseFloat(item.Actualized_Total);
              return (
                actualHours >= selectedRange.min &&
                actualHours < selectedRange.max
              );
            });
            setDialogTitle(
              `Crew Members with ${selectedRange.min}-${selectedRange.max} Hours (${filteredData.length} records)`,
            );
            setDialogData(filteredData);
            setOpenDialog(true);
          }
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
        borderRadius: 0,
        dataLabels: { position: "top" },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return val;
      },
      offsetY: -20,
      style: { fontSize: "12px", colors: ["#000"] },
    },
    stroke: { show: true, width: 2, colors: ["transparent"] },
    grid: { show: true, borderColor: "#E0E0E0", strokeDashArray: 4 },
    xaxis: {
      categories: [
        "0-10",
        "10-20",
        "20-30",
        "30-40",
        "40-50",
        "50-60",
        "60-70",
        "70-80",
        "80-90",
        "90+",
      ],
      labels: { style: { fontSize: "12px", fontFamily: "Montserrat" } },
    },
    yaxis: {
      min: 0,
      max: Math.ceil(Math.max(...processHoursDistribution) * 1.1),
      tickAmount: 6,
    },
    colors: ["#2196F3"],
    tooltip: {
      y: {
        formatter: function (val) {
          return val + " crew members";
        },
      },
    },
  };

  const chartOptionsPercentages = {
    ...chartOptions,
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return val + "%";
      },
      offsetY: -20,
      style: { fontSize: "12px", colors: ["#000"] },
    },
    yaxis: {
      min: 0,
      max: Math.ceil(Math.max(...calculatePercentages) * 1.1),
      tickAmount: 6,
    },
    tooltip: {
      y: {
        formatter: function (val) {
          return val + "%";
        },
      },
    },
  };

  const hoursDistributionSeries = [
    { name: "Crew Members", data: processHoursDistribution },
  ];
  const hoursDistributionPercentSeries = [
    { name: "Distribution (%)", data: calculatePercentages },
  ];

  const styles = useMemo(
    () => ({
      tableHeader: {
        display: "flex",
        alignItems: "center",
        marginBottom: 2,
      },
      headerText: {
        fontWeight: "bold",
        color: "#c71b27ff",
        marginRight: 2,
        fontFamily: "Montserrat",
      },
      headerLine: {
        flexGrow: 1,
        height: 3,
        background: "linear-gradient(to right, #c71b27ff, transparent)",
      },
      appBar: {
        position: "sticky",
        top: 0,
        zIndex: 1,
        padding: 0,
        transition: "transform 0.3s ease",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        backdropFilter: "blur(10px)",
        borderRadius: "10px",
      },
    }),
    [],
  );

  // Memoize columns array to prevent unnecessary re-renders
  const columns = useMemo(
    () => [
      { field: "ID", headerName: "ID", flex: 0.5, type: "string" },
      { field: "Name", headerName: "Name", flex: 1.5, type: "string" },
      { field: "FleetType", headerName: "Fleet", flex: 0.8, type: "string" },
      { field: "CrewRank", headerName: "Rank", flex: 0.8, type: "string" },
      { field: "CrewBase", headerName: "Base", flex: 0.8, type: "string" },
      {
        field: "CrewStatus",
        headerName: "Crew Status",
        flex: 1.2,
        type: "string",
      },
      {
        field: "AvailableDays",
        headerName: "Available Days",
        flex: 1.2,
        type: "string",
      },
      {
        field: "DHHours",
        headerName: "DH Hours",
        flex: 0.7,
        type: "number",
      },
      {
        field: "DHHoursTilDate",
        headerName: "DH Till Date",
        flex: 0.7,
        type: "number",
      },
      {
        field: "Published_SIM",
        headerName: "SIM",
        flex: 0.7,
        type: "number",
      },
      {
        field: "Published_FLT",
        headerName: "FLT",
        flex: 0.7,
        type: "number",
      },
      {
        field: "Published_Total",
        headerName: "Total",
        flex: 0.7,
        type: "number",
      },
      {
        field: "ActualTillDate_SIM",
        headerName: "SIM",
        flex: 0.7,
        type: "number",
      },
      {
        field: "ActualTillDate_FLT",
        headerName: "FLT",
        flex: 0.7,
        type: "number",
      },
      {
        field: "ActualTillDate_Total",
        headerName: "Total",
        flex: 0.7,
        type: "number",
      },
      {
        field: "Actualized_SIM",
        headerName: "SIM",
        flex: 0.7,
        type: "number",
      },
      {
        field: "Actualized_FLT",
        headerName: "FLT",
        flex: 0.7,
        type: "number",
      },
      {
        field: "Actualized_Total",
        headerName: "Total",
        flex: 0.7,
        type: "number",
      },
      {
        field: "Variance",
        headerName: "(Actualized Total - Published Total)",
        flex: 0.8,
        type: "number",
      },
    ],
    [],
  );

  const getCellStyle = useCallback((field) => {
    // Styling for new columns (DH Hours)
    if (field === "DHHours" || field === "DHHoursTilDate") {
      return { backgroundColor: "rgba(224, 224, 224, 0.3)" }; // Light Grey
    }
    if (field.startsWith("Published_")) {
      return { backgroundColor: "rgba(255, 242, 204, 0.3)" };
    } else if (field.startsWith("ActualTillDate_")) {
      return { backgroundColor: "rgba(173, 216, 230, 0.3)" };
    } else if (field.startsWith("Actualized_")) {
      return { backgroundColor: "rgba(144, 238, 144, 0.3)" };
    } else if (field === "Variance") {
      return { backgroundColor: "rgba(221, 160, 221, 0.3)" };
    }
    return {};
  }, []);

  const getHeaderStyle = useCallback((field) => {
    // Styling for new columns (DH Hours)
    if (field === "DHHours" || field === "DHHoursTilDate") {
      return {
        backgroundColor: "#E0E0E0", // Grey
        color: "black",
      };
    }
    if (field.startsWith("Published_")) {
      return {
        backgroundColor: "#FFE5B4",
        color: "black",
      };
    } else if (field.startsWith("ActualTillDate_")) {
      return {
        backgroundColor: "#ADD8E6",
        color: "black",
      };
    } else if (field.startsWith("Actualized_")) {
      return {
        backgroundColor: "#90EE90",
        color: "black",
      };
    } else if (field === "Variance") {
      return {
        backgroundColor: "#DDA0DD",
        color: "black",
      };
    }
    return {
      backgroundColor: "#d33d47ff",
      color: "white",
    };
  }, []);

  // Get unique values for each column from the entire dataset (not just current page)
  const getUniqueColumnValues = useCallback((data, column) => {
    if (!data || data.length === 0) return [];
    const values = data
      .map((item) => item[column])
      .filter((value) => value !== undefined && value !== null);
    return [...new Set(values)];
  }, []);

  const mainTableColumnOptions = useMemo(() => {
    const options = {};
    columns.forEach((column) => {
      options[column.field] = getUniqueColumnValues(
        crewListFilteredData,
        column.field,
      );
    });
    return options;
  }, [crewListFilteredData, columns, getUniqueColumnValues]);

  const dialogTableColumnOptions = useMemo(() => {
    const options = {};
    columns.forEach((column) => {
      options[column.field] = getUniqueColumnValues(dialogData, column.field);
    });
    return options;
  }, [dialogData, columns, getUniqueColumnValues]);

  const getFilteredAndSortedRows = useCallback(
    (data, sortConfig, filters) => {
      let processedRows = data
        ? data.map((item) => ({
            ID: item.ID,
            Name: item.Name,
            FleetType: item.FleetType,
            CrewRank: item.CrewRank,
            CrewBase: item.CrewBase,
            CrewStatus: item.CrewStatus,
            // Added new columns mapping
            AvailableDays: parseFloat(item.AvailableDays || 0),
            DHHours: parseFloat(item.DHHours || 0),
            DHHoursTilDate: parseFloat(item.DHHoursTilDate || 0),
            // End new columns
            Published_SIM: item.Published_SIM,
            Published_FLT: item.Published_FLT,
            Published_Total: parseFloat(item.Published_Total || 0),
            ActualTillDate_SIM: item.ActualTillDate_SIM,
            ActualTillDate_FLT: item.ActualTillDate_FLT,
            ActualTillDate_Total: parseFloat(item.ActualTillDate_Total || 0),
            Actualized_SIM: item.Actualized_SIM,
            Actualized_FLT: item.Actualized_FLT,
            Actualized_Total: parseFloat(item.Actualized_Total || 0),
            Variance: parseFloat(item.Variance || 0),
            MonthYear: item.MonthYear,
          }))
        : [];
      processedRows = applyFilters(processedRows, filters);
      if (sortConfig.key) {
        processedRows.sort((a, b) => {
          const aValue = a[sortConfig.key];
          const bValue = b[sortConfig.key];
          if (aValue === null || aValue === undefined) return 1;
          if (bValue === null || bValue === undefined) return -1;
          // Check if the values are numeric (either as numbers or numeric strings)
          const isNumeric =
            !isNaN(parseFloat(aValue)) && !isNaN(parseFloat(bValue));
          if (isNumeric) {
            const numA = parseFloat(aValue);
            const numB = parseFloat(bValue);
            return sortConfig.direction === "asc" ? numA - numB : numB - numA;
          }
          // For non-numeric values, use string comparison
          if (typeof aValue === "string" && typeof bValue === "string") {
            return sortConfig.direction === "asc"
              ? aValue.localeCompare(bValue)
              : bValue.localeCompare(aValue);
          }
          // Fallback to default comparison
          return sortConfig.direction === "asc"
            ? aValue - bValue
            : bValue - aValue;
        });
      }
      return processedRows;
    },
    [applyFilters],
  );

  const mainTableRows = getFilteredAndSortedRows(
    crewListFilteredData,
    sortConfig,
    filters,
  );
  const dialogTableRows = getFilteredAndSortedRows(
    dialogData,
    dialogSortConfig,
    dialogFilters,
  );

  const handleSort = (field) => {
    setSortConfig((prev) => ({
      key: field,
      direction:
        prev.key === field && prev.direction === "asc" ? "desc" : "asc",
    }));
    setPage(0);
  };

  const handleDialogSort = (field) => {
    setDialogSortConfig((prev) => ({
      key: field,
      direction:
        prev.key === field && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedRows = mainTableRows.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setDialogFilters({});
    setDialogSortConfig({ key: "Actualized_Total", direction: "desc" });
  };

  const renderTableHead = useCallback(
    (
      sortConfig,
      handleSort,
      currentFilters,
      onFilterChange,
      data,
      columnOptions,
      isDialog = false,
    ) => (
      <TableHead sx={{ position: "sticky", top: 0, zIndex: 10 }}>
        <TableRow sx={{ position: "sticky", top: 0, zIndex: 11 }}>
          <TableCell colSpan={9} sx={{ borderBottom: "none", p: 0 }} />
          <TableCell
            colSpan={3}
            align="center"
            sx={{
              backgroundColor: "#FFE5B4",
              color: "black",
              fontWeight: "bold",
              fontSize: "0.8rem",
              fontFamily: "Montserrat",
              p: 1,
              position: "sticky",
              left: 0,
              zIndex: 12,
            }}
          >
            Published (Whole Month)
          </TableCell>
          <TableCell
            colSpan={3}
            align="center"
            sx={{
              backgroundColor: "#B3D9FF",
              color: "black",
              fontWeight: "bold",
              fontSize: "0.8rem",
              fontFamily: "Montserrat",
              p: 1,
              position: "sticky",
              left: 0,
              zIndex: 12,
            }}
          >
            Actual Till Date
          </TableCell>
          <TableCell
            colSpan={3}
            align="center"
            sx={{
              backgroundColor: "#B8E6B8",
              color: "black",
              fontWeight: "bold",
              fontSize: "0.8rem",
              fontFamily: "Montserrat",
              p: 1,
              position: "sticky",
              left: 0,
              zIndex: 12,
            }}
          >
            Actualized (Till End of Month)
          </TableCell>
          <TableCell
            colSpan={1}
            align="center"
            sx={{
              backgroundColor: "#E6CCE6",
              color: "black",
              fontWeight: "bold",
              fontSize: "0.8rem",
              fontFamily: "Montserrat",
              p: 1,
              position: "sticky",
              left: 0,
              zIndex: 12,
            }}
          >
            Variance
          </TableCell>
        </TableRow>
        {/* Second header row - Sub-headers, now also sticky below the first row */}
        <TableRow sx={{ position: "sticky", top: 40, zIndex: 11 }}>
          {columns.map((column) => {
            const headerSx = {
              fontWeight: "bold",
              fontFamily: "Montserrat",
              fontSize: isDialog ? "0.6rem" : "0.6rem",
              padding: "4px",
              height: "30px",
              borderRight: "1px solid #e0e0e0",
              minWidth: `${column.flex * 60}px`,
              "&:last-child": { borderRight: "none" },
              ...getHeaderStyle(column.field),
              position: "sticky",
              left: 0,
              zIndex: 12,
            };
            return (
              <TableCell key={column.field} sx={headerSx}>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <TableSortLabel
                    active={sortConfig.key === column.field}
                    direction={
                      sortConfig.key === column.field
                        ? sortConfig.direction
                        : "asc"
                    }
                    onClick={() => handleSort(column.field)}
                  >
                    {column.headerName}
                  </TableSortLabel>
                  {/* <ExcelFilter
                    column={column.field}
                    data={data}
                    options={columnOptions[column.field]}
                    onFilterChange={onFilterChange}
                    currentFilters={currentFilters}
                    columnType={column.type}
                  /> */}
                </Box>
              </TableCell>
            );
          })}
        </TableRow>
      </TableHead>
    ),
    [columns, getHeaderStyle],
  );

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <Navbar
        name={"Actual Crew Hours Distribution"}
        loadDate={ActualHourLastUpdate}
      />
      <Box sx={{ flex: 1, overflow: "auto", backgroundColor: "#F5F5F5" }}>
        <Container
          maxWidth={false}
          sx={{
            py: { xs: 1, md: 2 },
            px: { xs: 1, md: 3 },
            height: "100%",
            maxWidth: "2000px",
            margin: "0 auto",
          }}
        >
          <AppBar position="sticky" sx={styles.appBar}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <ActualCrewHoursFilters
                  crewGrossData={crewCrewList}
                  onFilterChange={handleFilterChange}
                  loading={loading}
                />
              </Grid>
            </Grid>
          </AppBar>
          <Box
            sx={{
              display: "flex",
              justifyContent: "end",
              alignItems: "center",
              marginTop: 1,
            }}
          >
            <Typography
              variant="body"
              sx={{
                color: "#f57447",
                marginRight: 2,
                fontFamily: "Montserrat",
                textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
              }}
            >
              Updated At :
            </Typography>
            <Typography
              variant="body"
              sx={{
                color: "#f57447",
                fontFamily: "Montserrat",
                marginRight: 4,
                textShadow: "1px 1px 3px rgba(0, 0, 0, 0.2)",
              }}
            >
              {ActualHourLastUpdate ? ActualHourLastUpdate : "N/A"}
            </Typography>
          </Box>
          <Grid container spacing={2} sx={{ mt: "20px", mb: 2 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(232, 245, 233, 0.8)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  border: "1px solid rgba(226, 0, 26, 0.62)",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                      color: "#1B5E20",
                    }}
                  >
                    Published Hours Count
                  </Typography>
                  <AccessTime
                    sx={{ color: "#1B5E20", marginRight: 1, fontSize: "40px" }}
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                    color: "#1B5E20",
                  }}
                >
                  {statistics.publishedHeadCount}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(243, 229, 245, 0.8)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  border: "1px solid rgba(226, 0, 26, 0.62)",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                      color: "#4A148C",
                    }}
                  >
                    Actual Hours Count
                  </Typography>
                  <CheckCircle
                    sx={{ color: "#4A148C", marginRight: 1, fontSize: "40px" }}
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                    color: "#4A148C",
                  }}
                >
                  {statistics.actualCrewHoursCount}
                </Typography>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Paper
                sx={{
                  p: 2,
                  bgcolor: "rgba(255, 243, 224, 0.8)",
                  borderRadius: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  border: "1px solid rgba(226, 0, 26, 0.62)",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.2rem" },
                      color: "#E65100",
                    }}
                  >
                    Variance Hours
                  </Typography>
                  <Warning
                    sx={{ color: "#E65100", marginRight: 1, fontSize: "40px" }}
                  />
                </Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "Montserrat",
                    fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2rem" },
                    color: "#E65100",
                  }}
                >
                  {statistics.varianceHoursCount}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Paper sx={{ p: 2, border: "1px solid rgba(226, 0, 26, 0.62)" }}>
                <Typography
                  variant="h6"
                  sx={{ mb: 2, fontFamily: "Montserrat" }}
                >
                  Hours Distribution
                </Typography>
                {loading ? (
                  <AirplaneLoader message="" />
                ) : (
                  <ReactApexChart
                    options={chartOptions}
                    series={hoursDistributionSeries}
                    type="bar"
                    height={200}
                  />
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Paper sx={{ p: 2, border: "1px solid rgba(226, 0, 26, 0.62)" }}>
                <Typography
                  variant="h6"
                  sx={{ mb: 2, fontFamily: "Montserrat" }}
                >
                  Hours Distribution(%)
                </Typography>
                {loading ? (
                  <AirplaneLoader message="" />
                ) : (
                  <ReactApexChart
                    options={chartOptionsPercentages}
                    series={hoursDistributionPercentSeries}
                    type="bar"
                    height={200}
                  />
                )}
              </Paper>
            </Grid>
          </Grid>
          <Paper
            sx={{ p: 2, mb: 4, border: "1px solid rgba(226, 0, 26, 0.62)" }}
          >
            {loading ? (
              <TableSkeleton />
            ) : (
              <>
                <Box sx={styles.tableHeader}>
                  <Typography variant="h5" sx={styles.headerText}>
                    Crew List
                  </Typography>
                  <Box sx={styles.headerLine} />
                  <Box
                    flex={1}
                    display="flex"
                    justifyContent="flex-end"
                    gap={1}
                  >
                    {Object.keys(filters).length > 0 && (
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={handleResetFilters}
                        sx={{
                          textTransform: "none",
                          fontWeight: "normal",
                          fontFamily: "Montserrat",
                          borderColor: "#c71b27ff",
                          color: "#c71b27ff",
                          "&:hover": {
                            backgroundColor: "rgba(255, 99, 34, 0.1)",
                            borderColor: "#c71b27ff",
                          },
                        }}
                      >
                        Reset Filters
                      </Button>
                    )}
                    <ExportToExcel
                      apiData={mainTableRows}
                      columnDefs={columns}
                      fileName={`StatMach_Actual_Crew List_${currentDate}`}
                    />
                  </Box>
                </Box>
                <TableContainer
                  sx={{
                    maxHeight: 550,
                    boxShadow: 8,
                    border: "1px solid #e0e0e0",
                  }}
                >
                  <Table stickyHeader sx={{ position: "relative" }}>
                    {renderTableHead(
                      sortConfig,
                      handleSort,
                      filters,
                      handleTableFilterChange,
                      crewListFilteredData,
                      mainTableColumnOptions,
                    )}
                    <TableBody>
                      {paginatedRows.map((row, index) => (
                        <TableRow
                          key={row.ID}
                          sx={{
                            backgroundColor:
                              index % 2 === 0 ? "#FAFAFA" : "white",
                            height: "30px",
                          }}
                        >
                          {columns.map((column) => (
                            <TableCell
                              key={column.field}
                              sx={{
                                fontFamily: "Montserrat",
                                fontWeight: "medium",
                                fontSize: "0.8rem",
                                height: "30px",
                                padding: "6px",
                                borderRight: "1px solid #e0e0e0",
                                borderBottom: "1px solid #e0e0e0",
                                "&:last-child": { borderRight: "none" },
                                ...getCellStyle(column.field),
                              }}
                            >
                              {column.type === "number" ? (
                                <Box
                                  sx={{ textAlign: "center", width: "100%" }}
                                >
                                  {parseFloat(row[column.field] || 0).toFixed(
                                    2,
                                  )}
                                </Box>
                              ) : (
                                (row[column.field] ?? "")
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                <TablePagination
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  component="div"
                  count={mainTableRows.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </>
            )}
          </Paper>
          <FairnessCharts
            fairnessData={fairnessFilteredData}
            crewListFilteredData={crewListFilteredData}
            loading={loading}
          />
        </Container>
      </Box>
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="xxl"
        fullWidth
      >
        <DialogTitle>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            {dialogTitle}
            <IconButton onClick={handleCloseDialog}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Box sx={styles.tableHeader}>
            <Box flex={1} display="flex" justifyContent="flex-end" gap={1}>
              {Object.keys(dialogFilters).length > 0 && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleResetDialogFilters}
                  sx={{
                    textTransform: "none",
                    fontWeight: "normal",
                    fontFamily: "Montserrat",
                    borderColor: "#c71b27ff",
                    color: "#c71b27ff",
                    "&:hover": {
                      backgroundColor: "rgba(255, 99, 34, 0.1)",
                      borderColor: "#c71b27ff",
                    },
                  }}
                >
                  Reset Filters
                </Button>
              )}
              <ExportToExcel
                apiData={dialogTableRows}
                columnDefs={columns}
                fileName={`StatMach_${dialogTitle}_${currentDate}`}
              />
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TableContainer sx={{ maxHeight: 500, border: "1px solid #e0e0e0" }}>
            <Table stickyHeader>
              {" "}
              {/* FIX: Applied same sticky enhancements to dialog table */}
              {renderTableHead(
                dialogSortConfig,
                handleDialogSort,
                dialogFilters,
                handleDialogFilterChange,
                dialogData,
                dialogTableColumnOptions,
                true,
              )}
              <TableBody>
                {dialogTableRows.map((row, index) => (
                  <TableRow
                    key={row.ID}
                    sx={{
                      backgroundColor: index % 2 === 0 ? "#FAFAFA" : "white",
                      height: "36px",
                    }}
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={column.field}
                        sx={{
                          fontFamily: "Montserrat",
                          fontWeight: "medium",
                          fontSize: "0.9rem",
                          padding: "6px",
                          height: "30px",
                          borderRight: "1px solid #e0e0e0",
                          borderBottom: "1px solid #e0e0e0",
                          "&:last-child": { borderRight: "none" },
                          ...getCellStyle(column.field),
                        }}
                      >
                        {column.type === "number" ? (
                          <Box sx={{ textAlign: "center", width: "100%" }}>
                            {parseFloat(row[column.field] || 0).toFixed(2)}
                          </Box>
                        ) : (
                          (row[column.field] ?? "")
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
      </Dialog>
    </Box>
  );
};
export default ActualCrewHours;
