import { Box, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useMemo } from "react";

// Centralized renderCell function to reduce duplication
const renderCell = (params, fallback = "-") => (
  <Box sx={{ 
    fontFamily: "Montserrat", 
    textAlign: "center", 
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    p: 1
  }}>
    {params.value ?? fallback}
  </Box>
);

// Define columns with streamlined configuration
export const defaultColumns = [
  { field: "ID", headerName: "Crew ID", minWidth: 100, flex: 0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "Name", headerName: "Name", minWidth: 250, flex: 1.8, renderCell },
  { field: "Rank", headerName: "Rank", minWidth: 80, flex: 0.5, renderCell },
  { field: "FleetType", headerName: "Fleet Type", minWidth: 100, flex: 0.5, renderCell },
  { field: "Designation", headerName: "Designation", minWidth: 120, flex: 0.6, renderCell },
  { field: "CrewStatus", headerName: "Crew Status", minWidth: 120, flex: 0.6, renderCell },
  { field: "MonthYear", headerName: "Month & Year", minWidth: 120, flex: 0.6, renderCell },
  { field: "Actual_Block", headerName: "Actual Block", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "Scheduled_Block", headerName: "Scheduled Block", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "OB", headerName: "OB", minWidth: 80, flex: 0.4, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_Total", headerName: "Paid Block Total", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "Paid_Block_Base", headerName: "Paid Block Base", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_BasePay", headerName: "Paid Block Base Pay", minWidth: 140, flex: 0.7, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_40_70", headerName: "Paid Block 40-70", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_40_70_Pay", headerName: "Paid Block 40-70 Pay", minWidth: 140, flex: 0.7, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_70_80", headerName: "Paid Block 70-80", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_70_80_Pay", headerName: "Paid Block 70-80 Pay", minWidth: 140, flex: 0.7, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_80_90", headerName: "Paid Block 80-90", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_80_90_Pay", headerName: "Paid Block 80-90 Pay", minWidth: 140, flex: 0.7, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_90", headerName: "Paid Block 90", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "PaidBlock_90_Pay", headerName: "Paid Block 90 Pay", minWidth: 140, flex: 0.7, renderCell: (params) => renderCell(params, "0") },
  { field: "Total_OT_Pay", headerName: "Total OT Pay", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "Trainer_SIM", headerName: "Trainer SIM", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "Trainer_FLT", headerName: "Trainer FLT", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "Trainer", headerName: "Trainer", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "Trainer_Pay", headerName: "Trainer Pay", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "SOD", headerName: "SOD", minWidth: 80, flex: 0.4, renderCell: (params) => renderCell(params, "0") },
  { field: "SOD_Pay", headerName: "SOD Pay", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "PNF", headerName: "PNF", minWidth: 80, flex: 0.4, renderCell: (params) => renderCell(params, "0") },
  { field: "PNF_Pay", headerName: "PNF Pay", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "DayOff_CallUp", headerName: "Day Off Call-Up", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "DayOff_CallUp_Pay", headerName: "Day Off Call-Up Pay", minWidth: 140, flex: 0.7, renderCell: (params) => renderCell(params, "0") },
  { field: "DomesticLayover", headerName: "Domestic Layover", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "DomesticLayover_Pay", headerName: "Domestic Layover Pay", minWidth: 140, flex: 0.7, renderCell: (params) => renderCell(params, "0") },
  { field: "OfficeDuty", headerName: "Office Duty", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "OfficeDuty_Pay", headerName: "Office Duty Pay", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "GroundClass", headerName: "Ground Class", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "GroundClass_Pay", headerName: "Ground Class Pay", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "Total_Pay", headerName: "Total Pay", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
  { field: "SICK_Days", headerName: "Sick Days", minWidth: 100, flex: 0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "LWP_Days", headerName: "LWP Days", minWidth: 100, flex: 0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "GRS_Days", headerName: "GRS Days", minWidth: 100, flex: 0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "LIC_Days", headerName: "LIC Days", minWidth: 100, flex: 0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "TMU_Days", headerName: "TMU Days", minWidth: 100, flex: 0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "BA_Days", headerName: "BA Days", minWidth: 100, flex: 0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "REFUSAL_Days", headerName: "Refusal Days", minWidth: 100, flex:0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "UNSAT_Days", headerName: "Unsat Days", minWidth: 100, flex: 0.5, renderCell: (params) => renderCell(params, "0") },
  { field: "NegativeLeave_Days", headerName: "Negative Leave Days", minWidth: 140, flex: 0.7, renderCell: (params) => renderCell(params, "0") },
  { field: "Training_Days", headerName: "Training Days", minWidth: 120, flex: 0.6, renderCell: (params) => renderCell(params, "0") },
];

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
        <ErrorOutlineIcon sx={{ fontSize: 48, color: "#f87171", mb: 2 }} aria-label="No data available" />
        <Typography variant="body1" sx={{ fontFamily: "Montserrat", color: "#4b5563", textAlign: "center" }}>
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
        rowHeight={60} // Increased row height from 36 to 60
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
            padding: "8px", // Increased padding for better spacing with taller rows
            whiteSpace: "normal",
            overflowWrap: "break-word",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "0.75rem",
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