import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Paper,
  Button,
  Alert,
  Snackbar,
  Badge,
  Typography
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
  CrewType: ["FD"],
  Base: [
    "BDQ",
    "BLR",
    "BOM",
    "CCJ",
    "CCU",
    "CNN",
    "COK",
    "DEL",
    "HYD",
    "IDR",
    "IXC",
    "IXE",
    "JAI",
    "LKO",
    "MAA",
    "N/A",
    "TRV",
    "TRZ"
  ],
  Designation: ["EXPAT LINE CREW", "EXPAT UT", "LINE CREW", "UT"],
  DocType: [
    "AEP",
    "ATPL",
    "CPL",
    "EXPMED",
    "FATA",
    "FRRO",
    "FRTO",
    "IREND",
    "RTR"
  ],
  Doc_QualStatus: ["EXPIRED", "NOT ISSUED", "VALID"],
  FleetType: ["32F", "320", "737"],
  QualType: ["AVSEC", "DGR", "ELP", "MEDICAL", "PPC", "WETDRILL"],
  Rank: ["CP", "FO"],
  RosterCode: [
    "AEP_EXPIRE",
    "FATA",
    "GRS",
    "IR_EXP",
    "MEDEXPIRED",
    "NA",
    "NAP",
    "NO_AEP",
    "NTS",
    "NTS_LIC",
    "NTS_TRG",
    "OFF",
    "Others",
    "PNAP"
  ]
};

const FDDocQualExpiry = () => {
  // State management
  const [data, setData] = useState([]);
  const [filters, setFilters] = useState({
    CrewType: ["FD"],
    CrewID: "",
    FD_DocType: [],
    FD_QualType: [],
    Doc_QualStatus: [],
    Rank: [],
    FleetType: [],
    Base: [],
    Designation: [],
    RosterCode: []
  });
  const [sortModel, setSortModel] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info"
  });
  const [loading, setLoading] = useState(true);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState(
    defaultColumns.map(col => col.field)
  );

  // Fetch data function
  const fetchData = useCallback(async (currentFilters) => {
    try {
      setLoading(true);

      // Build query parameters
      const params = new URLSearchParams();
      params.append("ReportName", "FD_Doc/Qual");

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

  // Initial data fetch on mount
  useEffect(() => {
    setLoading(false); // Set loading to false initially
  }, []); // Remove initial data fetch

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
      CrewType: ["FD"],
      CrewID: "",
      FD_DocType: [],
      FD_QualType: [],
      Doc_QualStatus: [],
      Rank: [],
      FleetType: [],
      Base: [],
      Designation: [],
      RosterCode: []
    });
  }, []);

  const handleApplyFilters = useCallback(() => {
    fetchData(filters);
  }, [filters, fetchData]);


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
    return <AirplaneLoader message="Loading Flight Deck Doc/Qual Expiry Data..." />;
  }

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <HeaderSection
          handleResetFilters={handleResetFilters}
        />
        <FilterSection
          filters={filters}
          handleFilterChange={handleFilterChange}
          crewTypes={defaultFilterOptions.CrewType}
          ranks={defaultFilterOptions.Rank}
          fleetTypes={defaultFilterOptions.FleetType}
          bases={defaultFilterOptions.Base}
          designations={defaultFilterOptions.Designation}
          docTypes={defaultFilterOptions.DocType}
          qualTypes={defaultFilterOptions.QualType}
          docQualStatuses={defaultFilterOptions.Doc_QualStatus}
          rosterCodes={defaultFilterOptions.RosterCode}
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

export default FDDocQualExpiry;
