import { Box, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useMemo } from "react";

// Centralized renderCell function for centered content
const renderCell = (params, fallback = "-") => (
  <Box
    sx={{
      fontFamily: "Montserrat",
      textAlign: "center",
      width: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "100%",
      p: 1,
    }}
  >
    {params.value ?? fallback}
  </Box>
);

// Specific renderCell function for the Name column (left-aligned)
const renderNameCell = (params, fallback = "-") => (
  <Box
    sx={{
      fontFamily: "Montserrat",
      textAlign: "left",
      width: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-start",
      height: "100%",
      p: 1,
    }}
  >
    {params.value ?? fallback}
  </Box>
);

// Define columns with streamlined configuration based on API data structure
export const defaultColumns = [
  { field: "ID", headerName: "ID", minWidth: 60, flex: 0.3, renderCell },
  {
    field: "Name",
    headerName: "Name",
    minWidth: 260,
    flex: 1.6,
    renderCell: renderNameCell, // Use the left-aligned render function for Name
  },
  { field: "Base", headerName: "Base", minWidth: 60, flex: 0.5, renderCell },
  { field: "Rank", headerName: "Rank", minWidth: 60, flex: 0.5, renderCell },
  {
    field: "Designation",
    headerName: "Designation",
    minWidth: 110,
    flex: 0.7,
    renderCell,
  },
  {
    field: "CurrentSector",
    headerName: "Current Sector",
    minWidth: 120,
    flex: 0.7,
    renderCell,
  },
  {
    field: "CurrentFlightNumber",
    headerName: "Current Flight Number",
    minWidth: 140,
    flex: 0.8,
    renderCell,
  },
  {
    field: "CurrentSectorArrival",
    headerName: "Current Sector Arrival",
    minWidth: 150,
    flex: 0.8,
    renderCell,
  },
  {
    field: "NextSectorDeparture",
    headerName: "Next Sector Departure",
    minWidth: 160,
    flex: 0.9,
    renderCell,
  },
  {
    field: "NextFlightNumber",
    headerName: "Next Flight Number",
    minWidth: 140,
    flex: 0.8,
    renderCell,
  },
  {
    field: "NextSector",
    headerName: "Next Sector",
    minWidth: 120,
    flex: 0.7,
    renderCell,
  },
  {
    field: "LayoverDuration",
    headerName: "Layover Duration",
    minWidth: 130,
    flex: 0.7,
    renderCell,
  },
  {
    field: "Merged",
    headerName: "Merged",
    minWidth: 80,
    flex: 0.5,
    renderCell,
  },
  {
    field: "LayoverPay($)",
    headerName: "Layover Pay ($)",
    minWidth: 100,
    flex: 0.6,
    renderCell,
  },
];

// Define default columns (always visible) based on requirements
export const DEFAULT_VISIBLE_COLUMNS = [
  "ID",
  "Name",
  "Base",
  "Rank",
  "CurrentSector",
  "CurrentFlightNumber",
  "CurrentSectorArrival",
  "NextSectorDeparture",
  "NextFlightNumber",
  "NextSector",
  "LayoverDuration",
];

// CHANGE: Define selectable columns explicitly for clarity
export const SELECTABLE_COLUMNS = ["Designation", "Merged", "LayoverPay($)"];

const ReportListTable = ({ data, loading, sortModel, onSortModelChange }) => {
  // Memoize processed data to avoid recomputation
  const processedData = useMemo(
    () =>
      data?.map((row, index) => ({
        ...row,
        uniqueId: row.ID || `${index}-${row.MonthYear || ""}-${row.Name || ""}`,
      })) || [],
    [data]
  );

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
      }}
    >
      <DataGrid
        rows={processedData}
        columns={defaultColumns}
        initialState={{
          pagination: { paginationModel: { pageSize: 10 } },
        }}
        pageSizeOptions={[5, 10, 25, 50, 100]}
        disableRowSelectionOnClick
        rowHeight={40}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        getRowId={(row) => row.uniqueId}
        loading={loading}
        sx={{
          "& .MuiDataGrid-row:nth-of-type(odd)": {
            backgroundColor: "rgba(254, 202, 202, 0.3)",
            fontFamily: "Montserrat",
            fontWeight: "500",
            fontSize: "0.75rem",
          },
          "& .MuiDataGrid-row:nth-of-type(even)": {
            backgroundColor: "rgba(207, 250, 254, 0.3)",
            fontFamily: "Montserrat",
            fontWeight: "500",
            fontSize: "0.75rem",
          },
          "& .MuiDataGrid-columnHeader": {
            fontWeight: "700",
            fontFamily: "Montserrat",
            backgroundColor: "#ff4d00",
            color: "#fff",
            fontSize: "0.875rem",
            textAlign: "center",
          },
          "& .MuiDataGrid-cell": {
            fontFamily: "Montserrat",
            padding: "2px",
            whiteSpace: "normal",
            overflowWrap: "break-word",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "0.70rem",
          },
          // Specific styling for the Name column to ensure left alignment
          "& .MuiDataGrid-cell--textLeft": {
            justifyContent: "flex-start",
            textAlign: "left",
          },
          "& .MuiDataGrid-footerContainer": {
            fontFamily: "Montserrat",
            backgroundColor: "#f3f4f6",
          },
        }}
      />
    </Box>
  );
};

export default ReportListTable;
