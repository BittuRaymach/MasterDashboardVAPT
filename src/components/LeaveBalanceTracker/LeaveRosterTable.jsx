import { Box, Typography, Grid } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";
import LeaveRosterFilter from "./LeaveRosterFilter";
import { useState, useMemo, useEffect } from "react";

const columns = [
  {
    field: "ID",
    headerName: "Crew ID",
    flex: 0.7,
    minWidth: 100,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "Name",
    headerName: "Name",
    flex: 1.2,
    minWidth: 180,
    align: "left",
    headerAlign: "center"
  },
  {
    field: "Rank",
    headerName: "Rank",
    flex: 0.6,
    minWidth: 90,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "LeaveStart",
    headerName: "Leave Start",
    flex: 0.8,
    minWidth: 130,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "LeaveEnd",
    headerName: "Leave End",
    flex: 0.8,
    minWidth: 130,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "LeaveCount",
    headerName: "Leave Count",
    flex: 0.8,
    minWidth: 130,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "LeaveType",
    headerName: "Leave Type",
    flex: 0.8,
    minWidth: 120,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "LeaveCode",
    headerName: "Leave Code",
    flex: 0.6,
    minWidth: 90,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "DutyDesc",
    headerName: "Duty Description",
    flex: 1,
    minWidth: 150,
    align: "left",
    headerAlign: "center"
  },
  {
    field: "CrewStatus",
    headerName: "Crew Status",
    flex: 0.8,
    minWidth: 120,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "Base",
    headerName: "Base",
    flex: 0.6,
    minWidth: 90,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "CrewType",
    headerName: "Crew Type",
    flex: 0.6,
    minWidth: 90,
    align: "center",
    headerAlign: "center"
  },
  {
    field: "FleetType",
    headerName: "Fleet Type",
    flex: 0.8,
    minWidth: 120,
    align: "center",
    headerAlign: "center"
  }
];

const LeaveRosterTable = ({ data = [] }) => {
  const [filteredData, setFilteredData] = useState(data);

  useEffect(() => {
    setFilteredData(data); // Sync with data prop
  }, [data]);

  const rows = useMemo(() => {
    if (!Array.isArray(filteredData)) return [];

    return filteredData
      .map((item, index) => ({
        id: index + 1,
        ID: item.ID || "",
        Name: item.Name || "",
        Base: item.Base || "",
        Rank: item.Rank || "",
        FleetType: item.FleetType || "",
        CrewType: item.CrewType || "",
        CrewStatus: item.CrewStatus || "",
        LeaveCode: item.LeaveCode || "",
        LeaveType: item.LeaveType || "",
        LeaveStart: item.LeaveStart || "",
        LeaveEnd: item.LeaveEnd || "",
        LeaveCount: item.LeaveCount || "",
        DutyDesc: item.DutyDesc || "",
        numericID: parseInt(item.ID) || 0,
        startDate: new Date(item.LeaveStart).getTime(),
      }))
      .sort((a, b) => {
        const idCompare = a.numericID - b.numericID;
        if (idCompare !== 0) return idCompare;
        return a.startDate - b.startDate;
      });
  }, [filteredData]);

  const handleFilterChange = (filters) => {
    const newFilteredData = data.filter((item) => {
      const matchesCrewId = !filters.crewId || item.ID.includes(filters.crewId);
      const matchesRank = !filters.rank.length || filters.rank.includes(item.Rank);
      const matchesBase = !filters.base.length || filters.base.includes(item.Base);
      const matchesFleet = !filters.fleet.length || filters.fleet.includes(item.FleetType);
      const matchesCrewStatus = !filters.crewStatus.length || filters.crewStatus.includes(item.CrewStatus);
      const matchesLeaveCode = !filters.leaveCode.length || filters.leaveCode.includes(item.LeaveCode);

      return (
        matchesCrewId &&
        matchesRank &&
        matchesBase &&
        matchesFleet &&
        matchesCrewStatus &&
        matchesLeaveCode
      );
    });

    // Prevent unnecessary updates
    if (JSON.stringify(newFilteredData) !== JSON.stringify(filteredData)) {
      setFilteredData(newFilteredData);
    }
  };

  return (
    <Box width="100%" sx={{ mt: 3 }}>
      <Grid size={{ xs: 12 }}>
        <Box
          sx={{
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            borderRadius: "8px",
            boxShadow: 1,
            padding: 2,
            mx: "auto",
          }}
        >
          <LeaveRosterFilter onFilterChange={handleFilterChange} leaveRosterData={data} />
          <Box display="flex" alignItems="center" marginBottom={2} marginTop={2}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: "bold",
                color: "#FF6600",
                marginRight: 2,
                fontFamily: "Montserrat",
              }}
            >
              Leave Roster
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
                height: 3,
                background: "linear-gradient(to right, #FF6600, transparent)",
              }}
            />
            <Box>
              <ExportToExcel
                apiData={rows}
                columnDefs={columns}
                fileName={`StatMach_Leave_Since_October_Report`}
              />
            </Box>
          </Box>

          <Box
            sx={{
              height: 660,
              width: "100%",
              "& .MuiDataGrid-root": {
                backgroundColor: "white",
                borderRadius: 2,
                boxShadow: 2,
                border: "none",
              },
            }}
          >
            <DataGrid
              rows={rows}
              columns={columns}
              initialState={{
                sorting: { sortModel: [{ field: "ID", sort: "asc" }] },
                pagination: { pageSize: 25 },
              }}
              sortingOrder={["asc", "desc"]}
              disableRowSelectionOnClick
              density="compact"
              autoHeight={false}
              pagination
              pageSizeOptions={[10, 25, 50]}
              autoPageSize
              rowHeight={40}
              getRowClassName={(params) => {
                const currentRow = params.row;
                const prevRow = rows[params.row.id - 2];
                if (prevRow && prevRow.ID !== currentRow.ID) {
                  return "different-crew-member";
                }
                return "";
              }}
              sx={{
                "& .MuiDataGrid-row:nth-of-type(odd)": {
                  backgroundColor: "rgba(255, 224, 224, 0.8)",
                  fontFamily: "Montserrat",
                },
                "& .MuiDataGrid-row:nth-of-type(even)": {
                  backgroundColor: "rgba(224, 255, 255, 0.8)",
                  fontFamily: "Montserrat",
                },
                "& .MuiDataGrid-columnHeader": {
                  fontWeight: "bold",
                  fontFamily: "Montserrat",
                  backgroundColor: "#ff6322",
                  color: "white",
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                  whiteSpace: "normal",
                  overflow: "hidden",
                  wordBreak: "break-word",
                },
                "& .MuiDataGrid-cell": {
                  display: "flex",
                  alignItems: "center",
                  fontFamily: "Montserrat",
                },
              }}
            />
          </Box>
        </Box>
      </Grid>
    </Box>
  );
};

export default LeaveRosterTable;