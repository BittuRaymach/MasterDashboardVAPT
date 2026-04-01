import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Paper,
  Button,
  Alert,
  Snackbar,
  Badge,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import HeaderSection from "./components/HeaderSection";
import FilterSection from "./components/FilterSection";
import ReportListTable, { defaultColumns } from "./components/ReportListTable";
import ExportDialog from "./components/ExportDialog";
import AirplaneLoader from "../../Loader/AirplaneLoader";
import { aixApi } from "../../../app/services/api";

// Default filter options
const defaultFilterOptions = {
  Base: [
    "BDQ", "BLR", "BOM", "CCJ", "CCU", "CNN", "DEL", 
    "HYD", "IDR", "IXC", "IXE", "JAI", "LKO", "MAA", "TRV", "TRZ"
  ],
  CrewType: ["FD", "CC"],
  Designation: ["Line Crew", "Expat Line Crew", "UT", "Expat UT"],
  FleetType: ["320", "737", "Cross"],
  Rank: ["CP", "FO", "SCC", "CC", "TRCC"],
  InstructorType: ["DE", "TRI", "LTC"],
  SelectedStats: [
    "Block Hour",
    "Duty Hour",
    "FDP Hour",
    "Sim Trainer Hour",
    "FLT Trainer Hour",
    "Non-Trainer FLT Hour",
    "DH Hour"
  ]
};

const CrewRosterStatistics = () => {
  // State management
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({
    FromDate: new Date().toISOString().slice(0, 10),
    ToDate: new Date().toISOString().slice(0, 10),
    CrewID: "",
    CrewType: "",
    Designation: [],
    Rank: [],
    FleetType: [],
    Base: [],
    InstructorType: [],
    SelectedStats: []
  });
  const [sortModel, setSortModel] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info"
  });
  const [loading, setLoading] = useState(false);
  const [headerImage, setHeaderImage] = useState(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState(
    defaultColumns.map(col => col.field)
  );

  // Load header image
  useEffect(() => {
    const img = new Image();
    img.src = "../../assets/pdf/header.png";
    img.onload = () => {
      setHeaderImage(img.src);
    };
  }, []);

  // Fetch data function
  const fetchData = useCallback(async (currentFilters) => {
    try {
      setLoading(true);

      // Validate mandatory fields
      const missingFields = [];
      if (!currentFilters.FromDate) missingFields.push("Start Date");
      if (!currentFilters.ToDate) missingFields.push("End Date");

      if (missingFields.length > 0) {
        setSnackbar({
          open: true,
          message: `Please fill in the following mandatory fields: ${missingFields.join(", ")}`,
          severity: "warning"
        });
        setLoading(false);
        return;
      }

      // Build query parameters
      const params = new URLSearchParams();
      params.append("ReportName", "CrewRosterStatistics");

      // Add filter parameters
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value) {
          if (Array.isArray(value) && value.length > 0) {
            params.append(key, value.join(","));
          } else if (typeof value === "string" && value.trim() !== "") {
            params.append(key, value);
          }
        }
      });

      const response = await aixApi.get(`/getReports?${params.toString()}`);

      if (response.data) {
        setData(response.data.Report);
        setSnackbar({
          open: true,
          message: "Data loaded successfully",
          severity: "success"
        });
      }
    } catch (err) {
      setData([]);
      setSnackbar({
        open: true,
        message: "Error fetching data: " + err.message,
        severity: "error"
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Event handlers
  const handleFilterChange = useCallback(
    (field) => (value) => {
      setFilters((prev) => ({
        ...prev,
        [field]: value
      }));
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setFilters({
      FromDate: new Date().toISOString().slice(0, 10),
      ToDate: new Date().toISOString().slice(0, 10),
      CrewID: "",
      CrewType: "",
      Designation: [],
      Rank: [],
      FleetType: [],
      Base: [],
      InstructorType: [],
      SelectedStats: []
    });
  }, []);

  const handleApplyFilters = useCallback(() => {
    fetchData(filters);
  }, [filters, fetchData]);

  // Function for HeaderSection
  const hasValidFilters = useCallback(() => {
    return filters.FromDate && filters.ToDate;
  }, [filters.FromDate, filters.ToDate]);

  // Memoize the filtered and sorted data
  const processedData = useMemo(() => {
    if (!data) return [];

    let result = [...data];

    // Apply sorting
    if (sortModel.length > 0) {
      const { field, sort } = sortModel[0];
      result.sort((a, b) => {
        if (a[field] < b[field]) return sort === "asc" ? -1 : 1;
        if (a[field] > b[field]) return sort === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, sortModel]);

  if (loading) {
    return <AirplaneLoader message="Loading Crew Roster Statistics..." />;
  }

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <HeaderSection
          headerImage={headerImage}
          hasValidFilters={hasValidFilters}
          handleSaveFilter={() => {}}
          handleResetFilters={handleResetFilters}
        />
        <FilterSection
          filters={filters}
          handleFilterChange={handleFilterChange}
          ranks={defaultFilterOptions.Rank}
          fleetTypes={defaultFilterOptions.FleetType}
          bases={defaultFilterOptions.Base}
          designations={defaultFilterOptions.Designation}
          instructorTypes={defaultFilterOptions.InstructorType}
          selectedStats={defaultFilterOptions.SelectedStats}
          onApplyFilters={handleApplyFilters}
        />
      </Paper>

      {!loading && (!data || data.length === 0) ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "200px",
            width: "100%",
            bgcolor: "white",
            borderRadius: 1,
            boxShadow: 1
          }}
        >
          <Typography
            variant="h6"
            color="textSecondary"
            sx={{ textAlign: "center", fontFamily: "Montserrat" }}
          >
            No data available. Please select filters and click Apply to fetch data.
          </Typography>
        </Box>
      ) : (
        <Box sx={{ flexGrow: 1, minHeight: 0 }}>
          <ReportListTable
            data={processedData}
            loading={loading}
            sortModel={sortModel}
            onSortModelChange={setSortModel}
          />
        </Box>
      )}

      <Box
        sx={{
          mt: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() => setDownloadOpen(true)}
            sx={{
              bgcolor: "#0097A7",
              "&:hover": {
                bgcolor: "#00838F"
              },
              fontFamily: "Montserrat"
            }}
            disabled={loading || !data || data.length === 0}
          >
            Download Options
          </Button>
          <Badge badgeContent={processedData.length} color="primary" max={9999}>
            <Typography
              variant="body2"
              color="text.secondary"
              fontFamily="Montserrat"
            >
              Showing {processedData.length} records
            </Typography>
          </Badge>
        </Box>
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <ExportDialog
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        data={processedData}
        columns={defaultColumns}
        filters={filters}
        selectedColumns={selectedColumns}
        handleColumnToggle={(column) => {
          setSelectedColumns(prev =>
            prev.includes(column)
              ? prev.filter(col => col !== column)
              : [...prev, column]
          );
        }}
        handleSelectAllColumns={() => {
          setSelectedColumns(
            selectedColumns.length === defaultColumns.length
              ? []
              : defaultColumns.map(col => col.field)
          );
        }}
      />
    </Box>
  );
};

export default CrewRosterStatistics;
