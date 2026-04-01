import {
  Box,
  Paper,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";
import { useState } from "react";
import { GridToolbar } from "@mui/x-data-grid/internals";
import { DataGrid } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";

const columns = [
  { label: "ID", key: "ID", width: 100 },
  // { label: "Category", key: "Category", width: 180 },
  { label: "Crew Name", key: "CrewName", width: 300 },
  { label: "Crew Status", key: "CrewStatus", width: 130 },
  // { label: "Crew Type", key: "CrewType", width: 130 }, 
  { label: "Date", key: "Date", width: 120 },
  { label: "Fleet Type", key: "FleetType", width: 130 },
  { label: "Rank", key: "Rank", width: 120 },
  { field: "Base", key: "Base", width: 130 },
  { label: "Roster Code", key: "activityTypeCode", width: 150 },
  { label: "Flight Details", key: "FlightDetails", width: 430 },
];

const ChartWrapper = ({ title, subtitle, children, filteredData, show, activityCodeColumn = true, flightDetails = false }) => {
  const [open, setOpen] = useState(false);
  const totalCrew = filteredData?.length || 0;
  const currentDate = new Date().toISOString().split("T")[0];

  // Use filteredData as popupData for the dialog
  const popupData = filteredData || [];

  // Filter columns based on activityCodeColumn and flightDetails props
  let filteredColumns = columns;
  if (!activityCodeColumn) {
    filteredColumns = filteredColumns.filter((col) => col.key !== "activityTypeCode");
  }
  if (!flightDetails) {
    filteredColumns = filteredColumns.filter((col) => col.key !== "FlightDetails");
  }

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <Paper
      elevation={2}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: 2,
        overflow: "hidden",
        transition: "all 0.3s ease-in-out",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: 4,
        },
      }}
    >
      <Box sx={{ p: 2, pb: 0, borderBottom: "1px solid #f0f0f0" }}>
        <Typography
          variant="h6"
          sx={{
            fontFamily: "Montserrat",
            fontSize: { xs: "0.9rem", sm: "1rem", md: "1.1rem" },
            fontWeight: 600,
            color: "#333",
          }}
        >
          {title}
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{
              fontFamily: "Montserrat",
              fontSize: { xs: "0.75rem", sm: "0.85rem" },
              color: "#666",
              mt: 0.5,
            }}
          >
            {subtitle}
          </Typography>
          {show && (
            <Typography
              variant="subtitle2"
              onClick={handleOpen}
              sx={{
                fontFamily: "Montserrat",
                fontSize: { xs: "1rem", sm: "1.2rem" },
                mt: -5,
                cursor: "pointer",
                color: "#f57447",
                transition: "all 0.3s ease-in-out",
                border: "1px solid #f57447",
                borderRadius: "50px",
                padding: "1px 10px",
                backgroundColor: "rgba(245, 116, 71, 0.1)",
                "&:hover": {
                  border: "2px solid #f57447",
                  padding: "0px 9px",
                  backgroundColor: "rgba(245, 116, 71, 0.2)",
                },
              }}
            >
              {totalCrew}
            </Typography>
          )}
        </Box>
      </Box>
      <Box
        sx={{
          flex: 1,
          p: { xs: 1, md: 1 },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          "& .apexcharts-canvas": {
            background: "transparent !important",
          },
          "& .apexcharts-title-text": {
            fontFamily: "Montserrat !important",
          },
          "& .apexcharts-legend-text": {
            fontFamily: "Montserrat !important",
            fontSize: "0.85rem !important",
          },
          "& .apexcharts-tooltip": {
            fontFamily: "Montserrat !important",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1) !important",
          },
        }}
      >
        {children}
      </Box>

      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="crew-details-dialog"
        maxWidth="xxl"
        fullWidth
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontFamily: "Montserrat",
            fontWeight: "bold",
            fontSize: { xs: 20, sm: 24, md: 30 },
            textTransform: "uppercase",
            color: "#f57447",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          {title}
          <ExportToExcel
            apiData={popupData.map((row) => ({ ...row, id: row.ID }))}
            columnDefs={filteredColumns.map((col) => ({
              field: col.key,
              headerName: col.label,
              width: col.width, // Use defined width
              minWidth: 100, // Fallback minimum width
            }))}
            fileName={`StatMach_${title}_${currentDate}`}
          />
        </DialogTitle>
        <DialogContent
          sx={{
            p: 2,
            overflowY: "auto",
            scrollBehavior: "smooth",
            WebkitOverflowScrolling: "touch",
            "&::-webkit-scrollbar": {
              width: "8px",
            },
            "&::-webkit-scrollbar-track": {
              background: "#f1f1f1",
              borderRadius: "8px",
            },
            "&::-webkit-scrollbar-thumb": {
              background: "#FA6209",
              borderRadius: "8px",
              "&:hover": {
                background: "#d65000",
              },
            },
          }}
        >
          <Box sx={{ height: "700px" }}>
            <DataGrid
              rows={popupData.map((row) => ({ ...row, id: row.ID }))}
              columns={filteredColumns.map((col) => ({
                field: col.key,
                headerName: col.label,
                width: col.width, // Use defined width
                minWidth: 100, // Fallback minimum width
              }))}
              disableRowSelectionOnClick
              rowHeight={30}
              slots={{
                toolbar: GridToolbar,
              }}
              sx={{
                "& .MuiDataGrid-row:nth-of-type(odd)": {
                  backgroundColor: "rgba(255, 224, 224, 0.8)",
                  fontFamily: "Montserrat",
                  fontWeight: "medium",
                },
                "& .MuiDataGrid-row:nth-of-type(even)": {
                  backgroundColor: "rgba(224, 255, 255, 0.8)",
                  fontFamily: "Montserrat",
                  fontWeight: "medium",
                },
                "& .MuiDataGrid-columnHeader": {
                  fontWeight: "bold",
                  fontFamily: "Montserrat",
                  backgroundColor: "#ff6322",
                  color: "white",
                },
                "& .MuiDataGrid-virtualScroller": {
                  scrollBehavior: "smooth",
                  WebkitOverflowScrolling: "touch",
                },
                "& .MuiDataGrid-main": {
                  maxHeight: "100%",
                },
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default ChartWrapper;