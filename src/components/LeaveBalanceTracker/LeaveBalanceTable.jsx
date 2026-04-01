import { Box, Typography, Skeleton } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";
import { useMemo } from "react";

const columns = [
  { field: "crewId", headerName: "Crew ID", flex: 0.7, minWidth: 100, align: "center", headerAlign: "center" },
  { field: "name", headerName: "Name", flex: 1.2, minWidth: 180, align: "center", headerAlign: "center" },
  { field: "rank", headerName: "Rank", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "fleetType", headerName: "Fleet", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "base", headerName: "Base", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "crewStatus", headerName: "Crew Status", flex: 0.8, minWidth: 120, align: "center", headerAlign: "center" },
  { field: "crewType", headerName: "Crew Type", flex: 0.6, minWidth: 90, align: "center", headerAlign: "center" },
  { field: "plOpen", headerName: "PL Open", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "clOpen", headerName: "CL Open", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "slOpen", headerName: "SL Open", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "ewbOpen", headerName: "EWB Open", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "plTaken", headerName: "PL Taken", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "clTaken", headerName: "CL Taken", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "slTaken", headerName: "SL Taken", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "ewbTaken", headerName: "EWB Taken", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "plBalance", headerName: "PL Left", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "clBalance", headerName: "CL Left", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "slBalance", headerName: "SL Left", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  { field: "ewbBalance", headerName: "EWB Left", flex: 0.5, minWidth: 70, align: "center", headerAlign: "center" },
  // {
  //   field: "legality",
  //   headerName: "Legality",
  //   flex: 0.5,
  //   minWidth: 80,
  //   align: "center",
  //   headerAlign: "center",
  //   renderCell: (params) => (
  //     <Box
  //       sx={{
  //         width: '100%',
  //         height: '100%',
  //         display: 'flex',
  //         alignItems: 'center',
  //         justifyContent: 'center',
  //         fontWeight: 'bold'
  //       }}
  //     >
  //       {params.value}
  //     </Box>
  //   )
  // }
];

const LeaveBalanceTable = ({ data = [], isLoading }) => {
  // Get row class name based on legality
  const getRowClassName = (params) => {
    return parseInt(params.row.legality) === 1 ? 'legal-row' : 'illegal-row';
  };

  // Transform data with proper legality conversion
  const transformedRows = useMemo(
    () =>
      data.map((item, index) => ({
        id: index + 1,
        crewId: item.CrewID || "",
        name: item.Name || "",
        base: item.Base || "",
        rank: item.Rank || "",
        fleetType: item.FleetType || "",
        crewType: item.CrewType || "",
        crewStatus: item.CrewStatus || "",
        plTaken: item.PLTaken || 0,
        plBalance: item.PLBalance || 0,
        plOpen: item.PLOpen || 0,
        slTaken: item.SLTaken || 0,
        slBalance: item.SLBalance || 0,
        slOpen: item.SLOpen || 0,
        clTaken: item.CLTaken || 0,
        clBalance: item.CLBalance || 0,
        clOpen: item.CLOpen || 0,
        ewbTaken: item.EWBTaken || 0,
        ewbBalance: item.EWBBalance || 0,
        ewbOpen: item.EWBOpen || 0,
        negativeHeadcount: item["IS_Negative"] || 0,
        legality: parseInt(item.Legality) // Ensure legality is parsed as integer
      })),
    [data]
  );

  // Sort the data by legality (illegal first) then by crewId in ascending order
  const sortedRows = useMemo(() => {
    if (!Array.isArray(transformedRows)) return [];

    return [...transformedRows].sort((a, b) => {
      const legalityA = parseInt(a.legality);
      const legalityB = parseInt(b.legality);
      const idA = parseInt(a.crewId) || 0;
      const idB = parseInt(b.crewId) || 0;

      // Sort by legality first (0 before 1), then by crewId
      if (legalityA !== legalityB) {
        return legalityA - legalityB; // 0 (illegal) comes before 1 (legal)
      }
      return idA - idB; // Within same legality, sort by crewId
    });
  }, [transformedRows]);

  // Table Loading Skeleton
  const TableSkeleton = () => (
    <Box sx={{ width: "100%" }}>
      {/* Header Skeleton */}
      <Box display="flex" alignItems="center" justifyContent="space-between" width="100%" mb={3}>
        <Skeleton variant="text" width={250} height={45} />
        <Box sx={{ flexGrow: 1, mx: 2 }}>
          <Skeleton variant="text" height={30} />
        </Box>
        <Skeleton variant="rectangular" width={120} height={35} sx={{ borderRadius: 1 }} />
      </Box>

      {/* Table Skeleton */}
      <Box sx={{ height: 600 }}>
        {/* Header Row */}
        <Box sx={{ display: "flex", mb: 1 }}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rectangular"
              width={`${100 / 6}%`}
              height={52}
              sx={{ mx: 0.5, borderRadius: 1 }}
            />
          ))}
        </Box>

        {/* Data Rows */}
        {Array.from({ length: 8 }).map((_, rowIndex) => (
          <Box key={rowIndex} sx={{ display: "flex", mb: 1 }}>
            {Array.from({ length: 6 }).map((_, colIndex) => (
              <Skeleton
                key={colIndex}
                variant="text"
                width={`${100 / 6}%`}
                height={40}
                sx={{ mx: 0.5 }}
              />
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box width="100%" sx={{ mt: 2, mb: 2 }}>
      <Box
        sx={{
          background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
          borderRadius: "8px",
          boxShadow: 3,
          padding: 3
        }}
      >
        {isLoading ? (
          <TableSkeleton />
        ) : (
          <>
            {/* Header */}
            <Box
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              width="100%"
              mb={3}
            >
              <Typography
                variant="h4"
                sx={{
                  fontWeight: "bold",
                  color: "#FF6600",
                  fontFamily: "Montserrat",
                  textAlign: "center"
                }}
              >
                Leave Balance List
              </Typography>
              <Box
                sx={{
                  flexGrow: 1,
                  height: 3,
                  background: "linear-gradient(to right, #FF6600, transparent)"
                }}
              />
              <Box>
                <ExportToExcel
                  apiData={sortedRows}
                  columnDefs={columns}
                  fileName="StatMach_Leave_Balance"
                />
              </Box>
            </Box>

            {/* Data Grid */}
            <Box
              sx={{
                height: 750,
                width: "100%",
                backgroundColor: "white",
                borderRadius: "8px"
              }}
            >
              <DataGrid
                rows={sortedRows}
                columns={columns}
                pagination
                pageSizeOptions={[10, 25, 50]}
                autoPageSize
                rowHeight={30} // Decreased row height
                disableRowSelectionOnClick
                getRowClassName={getRowClassName}
                sx={{
                  "& .MuiDataGrid-row": {
                    "&.legal-row": {
                      backgroundColor: "#e8f5e9 !important",
                      "&:hover": {
                        backgroundColor: "#c8e6c9 !important"
                      },
                      "& .MuiDataGrid-cell": {
                        color: "#2e7d32 !important"
                      }
                    },
                    "&.illegal-row": {
                      backgroundColor: "#ffebee !important",
                      "&:hover": {
                        backgroundColor: "#ffcdd2 !important"
                      },
                      "& .MuiDataGrid-cell": {
                        color: "#c62828 !important"
                      }
                    }
                  },
                  "& .MuiDataGrid-columnHeader": {
                    fontWeight: "bold",
                    fontFamily: "Montserrat",
                    backgroundColor: "#ff6322",
                    color: "white"
                  },
                  "& .MuiDataGrid-columnHeaderTitle": {
                    whiteSpace: "normal",
                    overflow: "hidden",
                    wordBreak: "break-word"
                  },
                  "& .MuiDataGrid-cell": {
                    display: "flex",
                    alignItems: "center",
                    fontFamily: "Montserrat",
                    fontWeight: 500
                  }
                }}
              />
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export default LeaveBalanceTable;
