import { Box, Skeleton } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";

// Skeleton loader for the table
const SkeletonLoader = ({ columns, rowsNum }) => {
  return (
    <Box sx={{ boxShadow: 8, padding: 2 }}>
      {[...Array(rowsNum)].map((_, rowIndex) => (
        <Box
          key={rowIndex}
          sx={{
            display: "flex",
            mb: 1,
            alignItems: "center",
          }}
        >
          {columns.map((col, colIndex) => (
            <Skeleton
              key={colIndex}
              animation="wave"
              variant="rectangular"
              width={col.flex ? `${col.flex * 100}px` : col.width || 100}
              height={30}
              sx={{ mr: 2 }}
            />
          ))}
        </Box>
      ))}
    </Box>
  );
};

// Main table component
const TrainerUtilizationTable = ({ filteredData = [], status }) => {
  const currentDate = new Date().toISOString().split("T")[0];
  // Helper function to format date strings to "Month Year" format
  const formatDateToMonthYear = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
  };

  const fixedColumns = [
    { field: "ID", headerName: "ID", flex: 1 },
    { field: "Name", headerName: "Name", flex: 2 },
    { field: "Base", headerName: "Base", flex: 0.7 },
    { field: "FleetType", headerName: "Fleet", flex: 0.7 },
    { field: "FunctionCode", headerName: "FunctionCode", flex: 0.7 },
    { field: "Month", headerName: "Month", flex: 1.3 },
    { field: "InstructorType", headerName: "Trainer", flex: 0.9 },
    { field: "ACT_SIM_Hours", headerName: "SIM Trg", flex: 0.9 },
    { field: "ACT_FLT_Hours", headerName: "FLT Trg", flex: 0.9 },
    { field: "ACT_SIM_FLT_Hours", headerName: "Total Trg", flex: 1 },
    { field: "Non_Training_FLT_Hours", headerName: "Non Trg FLT", flex: 1.2 },
    { field: "DH_Hours", headerName: "DH", flex: 0.5 }
  ];

  const enhancedRows = filteredData.map((row, index) => ({
    id:  index, 
    ID: row.ID,
    Name: row.Name,
    Base: row.Base,
    FleetType: row.FleetType,
    Month: formatDateToMonthYear(row.Month), 
    InstructorType: row.InstructorType,
    FunctionCode: row.FunctionCode,
    ACT_SIM_Hours: row.ACT_SIM_Hours,
    ACT_FLT_Hours: row.ACT_FLT_Hours,
    ACT_SIM_FLT_Hours: row.ACT_SIM_FLT_Hours,
    Non_Training_FLT_Hours: row.Non_Training_FLT_Hours,
    DH_Hours: row.DH_Hours,
  }));

  return (
    <Box
      sx={{
        boxShadow: 8,
        height: "69vh",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        padding: 1
      }}
    >
      {status === "loading" ? (
        <SkeletonLoader columns={fixedColumns} rowsNum={18} />
      ) : (
        <>
          <Box flex={1} display="flex" justifyContent="flex-end">
            <ExportToExcel
              apiData={enhancedRows}
              columnDefs={fixedColumns}
              fileName={`StatMach_TrainerUtilization_Report_${currentDate}`}
            />
          </Box>
          <DataGrid
            rows={enhancedRows}
            columns={fixedColumns}
            // slots={{
            //   toolbar: GridToolbar
            // }}
            disableRowSelectionOnClick
            density="compact"
            autoHeight={false}
            sx={{
              height: "580px",
              "& .MuiDataGrid-row": {
                "&:nth-of-type(odd)": {
                  backgroundColor: "rgba(255, 224, 224, 0.8)",
                  fontFamily: "Montserrat",
                  fontWeight: "small",
                  fontSize: "0.9em"
                },
                "&:nth-of-type(even)": {
                  backgroundColor: "rgba(224, 255, 255, 0.8)",
                  fontFamily: "Montserrat",
                  fontWeight: "small",
                  fontSize: "0.9em"
                }
              },
              "& .MuiDataGrid-row:last-child .MuiDataGrid-cell": {
                // fontWeight: "bold",
                fontFamily: "Montserrat"
              },
              "& .MuiDataGrid-columnHeaders .MuiDataGrid-columnHeader:last-child":
                {
                  fontWeight: "bold",
                  fontFamily: "Montserrat",
                  backgroundColor: "rgba(200, 200, 200, 0.5)"
                },
              "& .MuiDataGrid-columnHeader": {
                fontWeight: "bold",
                fontFamily: "Montserrat",
                backgroundColor: "#ff6322",
                color: "white",
                fontSize: "1em"
              },
              "& .MuiDataGrid-columnHeaderTitle": {
                fontWeight: "bold",
                fontFamily: "Montserrat",
                backgroundColor: "#ff6322"
              }
            }}
          />
        </>
      )}
    </Box>
  );
};

export default TrainerUtilizationTable;
