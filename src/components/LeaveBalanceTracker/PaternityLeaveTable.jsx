import {
  Box,
  Typography,
  Grid,
  Skeleton,
  Button,
  TextField,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../../constant/path";
import { toast } from "react-toastify";
import LeavePATLFilter from "./LeavePATLFilter";

const BirthDateCell = ({ params }) => {
  const [localDate, setLocalDate] = useState(params.row.BirthDate || "");

  // Sync localDate with row changes
  useMemo(() => {
    setLocalDate(params.row.BirthDate || "");
  }, [params.row.BirthDate]);

  return (
    <TextField
      type="date"
      value={localDate}
      onChange={(e) => {
        setLocalDate(e.target.value);
        params.api.updateRows([
          { id: params.row.id, BirthDate: e.target.value },
        ]);
      }}
      size="small"
      sx={{ width: "100%" }}
      disabled={!params.row.isEdited}
    />
  );
};

const PaternityLeaveTable = ({ data = [], isLoading, adminDashboards }) => {
  const [rowSubmitting, setRowSubmitting] = useState({});
  const [submittedRows, setSubmittedRows] = useState({});
  const [filteredData, setFilteredData] = useState(data);

  useEffect(() => {
    setFilteredData(data); // Sync with data prop
  }, [data]);

  // Edit permissions
  const canEdit = useCallback(() => {
    return adminDashboards.includes("Leave");
  }, [adminDashboards]);

  const columns = useMemo(() => {
    const baseColumns = [
      {
        field: "CrewID",
        headerName: "Crew ID",
        flex: 0.7,
        minWidth: 100,
        headerAlign: "center",
        align: "center",
        sortable: true, // Enable sorting
      },
      {
        field: "Name",
        headerName: "Name",
        flex: 1.2,
        minWidth: 180,
        headerAlign: "center",
        align: "center",
        sortable: true,
      },
      {
        field: "RANK",
        headerName: "Rank",
        flex: 0.6,
        minWidth: 90,
        align: "center",
        headerAlign: "center",
        sortable: true,
      },
      // {
      //   field: "Base",
      //   headerName: "Base",
      //   flex: 0.6,
      //   minWidth: 90,
      //   align: "center",
      //   headerAlign: "center",
      //   sortable: true,
      // },
      {
        field: "LeaveCode",
        headerName: "Leave Code",
        flex: 0.8,
        minWidth: 120,
        align: "center",
        headerAlign: "center",
        sortable: true,
      },
      {
        field: "StartDate",
        headerName: "Start Date",
        flex: 0.8,
        minWidth: 130,
        align: "center",
        headerAlign: "center",
        sortable: true,
        // Custom comparator for date sorting
        sortComparator: (v1, v2) => {
          const date1 = v1 ? new Date(v1) : new Date(0);
          const date2 = v2 ? new Date(v2) : new Date(0);
          return date2 - date1; // Default descending
        },
      },
      {
        field: "EndDate",
        headerName: "End Date",
        flex: 0.8,
        minWidth: 130,
        align: "center",
        headerAlign: "center",
        sortable: true,
        sortComparator: (v1, v2) => {
          const date1 = v1 ? new Date(v1) : new Date(0);
          const date2 = v2 ? new Date(v2) : new Date(0);
          return date2 - date1;
        },
      },
      {
        field: "Slot",
        headerName: "Slot",
        flex: 0.8,
        minWidth: 130,
        align: "center",
        headerAlign: "center",
        sortable: true,
        type: "number", // Treat Slot as a number for proper sorting
      },
      {
        field: "PATLTaken",
        headerName: "PATL Taken",
        flex: 0.6,
        minWidth: 100,
        align: "center",
        headerAlign: "center",
        sortable: true,
        type: "number",
      },
      {
        field: "PATLBalance",
        headerName: "PATL Balance",
        flex: 0.6,
        minWidth: 100,
        align: "center",
        headerAlign: "center",
        sortable: true,
        type: "number",
      },
      {
        field: "EligibleForNextSlot",
        headerName: "Eligible For Next Slot",
        flex: 0.6,
        minWidth: 100,
        align: "center",
        headerAlign: "center",
        sortable: true,
        type: "number",
      },
      {
        field: "BirthDate",
        headerName: "Birth Date",
        flex: 0.8,
        minWidth: 150,
        align: "center",
        headerAlign: "center",
        sortable: true,
        sortComparator: (v1, v2) => {
          const date1 = v1 ? new Date(v1) : new Date(0);
          const date2 = v2 ? new Date(v2) : new Date(0);
          return date2 - date1;
        },
        renderCell: (params) => <BirthDateCell params={params} />,
      },
    ];

    if (canEdit()) {
      baseColumns.push({
        field: "submit",
        headerName: "Action",
        flex: 0.8,
        minWidth: 160,
        align: "center",
        headerAlign: "center",
        sortable: false, // Action column should not be sortable
        renderCell: (params) => (
          <Box
            sx={{
              display: "flex",
              gap: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {!params.row.isEdited && !params.row.submitted && (
              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={() => {
                  params.api.updateRows([
                    { id: params.row.id, isEdited: true },
                  ]);
                }}
                sx={{
                  fontFamily: "Montserrat",
                  fontWeight: 500,
                  minWidth: "70px",
                  px: 1,
                }}
              >
                Edit
              </Button>
            )}
            {params.row.isEdited && (
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  onClick={() =>
                    params.row.handleSubmit(params.row, params.api)
                  }
                  disabled={params.row.submitting || !params.row.BirthDate}
                  sx={{
                    fontFamily: "Montserrat",
                    fontWeight: 500,
                    minWidth: "70px",
                    px: 1,
                  }}
                >
                  {params.row.submitting ? "Submitting..." : "Save"}
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  size="small"
                  onClick={() => {
                    params.api.updateRows([
                      {
                        id: params.row.id,
                        isEdited: false,
                        BirthDate: params.row.originalBirthDate || "",
                      },
                    ]);
                  }}
                  disabled={params.row.submitting}
                  sx={{
                    fontFamily: "Montserrat",
                    fontWeight: 500,
                    minWidth: "70px",
                    px: 1,
                  }}
                >
                  Cancel
                </Button>
              </Box>
            )}
          </Box>
        ),
      });
    }

    return baseColumns;
  }, [canEdit]);

  const getRowClassName = (params) => {
    return parseInt(params.row.Legality) === 1 ? "legal-row" : "illegal-row";
  };

  const handleSubmit = async (row, api) => {
    setRowSubmitting((prev) => ({ ...prev, [row.id]: true }));
    try {
      const payload = {
        CrewID: parseInt(row.CrewID),
        CrewName: row.Name,
        ChildName: "",
        BirthDate: row.BirthDate,
      };

      const response = await fetch(`${BASE_URL}/insertBirthDate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to submit for CrewID ${row.CrewID}: ${response.statusText}`
        );
      }

      setSubmittedRows((prev) => ({ ...prev, [row.id]: true }));
      toast.success(
        `Birth date ${
          row.submitted ? "updated" : "submitted"
        } successfully for CrewID ${row.CrewID}`
      );
      api.updateRows([{ id: row.id, isEdited: false, submitted: true }]);
    } catch (error) {
      console.error("Error submitting birth date:", error);
      toast.error(`Error submitting birth date: ${error.message}`);
    } finally {
      setRowSubmitting((prev) => ({ ...prev, [row.id]: false }));
    }
  };

  const rows = useMemo(() => {
    if (!Array.isArray(filteredData)) return [];

    return filteredData.map((item, index) => ({
      id: index + 1,
      CrewID: item.CrewID || "",
      Name: item.Name || "",
      Base: item.Base || "",
      RANK: item.RANK || "",
      FleetType: item.FleetType || "",
      StartDate: item.StartDate || "",
      EndDate: item.EndDate || "",
      ExpiryDate: item.ExpiryDate || "",
      PATLTaken: item.PATLTaken || 0,
      LeaveCode: item.LeaveCode || "",
      PATLBalance: item.PATLBalance || 0,
      Slot: item.Slot || 0,
      EligibleForNextSlot: item.EligibleForNextSlot || "",
      Legality: parseInt(item.Legality) || 0,
      CrewIDNum: parseInt(item.CrewID) || 0,
      BirthDate: item.BirthDate || "",
      originalBirthDate: item.BirthDate || "",
      handleSubmit,
      submitting: !!rowSubmitting[index + 1],
      submitted: !!submittedRows[index + 1],
      isEdited: false,
    }));
  }, [filteredData, rowSubmitting, submittedRows]);

  const handleFilterChange = (filters) => {
    const newFilteredData = data.filter((item) => {
      const matchesCrewId = !filters.crewId || item.CrewID.includes(filters.crewId);
      const matchesRank =
        !filters.rank.length || filters.rank.includes(item.RANK);
      const matchesBase =
        !filters.base.length || filters.base.includes(item.Base);
      const matchesFleet =
        !filters.fleet.length || filters.fleet.includes(item.FleetType);

      return (
        matchesCrewId &&
        matchesRank &&
        matchesBase &&
        matchesFleet
      );
    });

    // Prevent unnecessary updates
    if (JSON.stringify(newFilteredData) !== JSON.stringify(filteredData)) {
      setFilteredData(newFilteredData);
    }
  };

  const TableSkeleton = () => (
    <Box sx={{ width: "100%" }}>
      <Box display="flex" alignItems="center" marginBottom={2}>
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
      <Box sx={{ height: 600 }}>
        <Box sx={{ display: "flex", mb: 1 }}>
          {Array.from({ length: canEdit() ? 12 : 11 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rectangular"
              width={`${100 / (canEdit() ? 12 : 11)}%`}
              height={52}
              sx={{ mx: 0.5, borderRadius: 1 }}
            />
          ))}
        </Box>
        {Array.from({ length: 10 }).map((_, rowIndex) => (
          <Box key={rowIndex} sx={{ display: "flex", mb: 1 }}>
            {Array.from({ length: canEdit() ? 12 : 11 }).map((_, colIndex) => (
              <Skeleton
                key={colIndex}
                variant="text"
                width={`${100 / (canEdit() ? 12 : 11)}%`}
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
          {isLoading ? (
            <TableSkeleton />
          ) : (
            <>
              <LeavePATLFilter
                onFilterChange={handleFilterChange}
                leavePATLData={data}
              />
              <Box display="flex" alignItems="center" marginBottom={2}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: "bold",
                    color: "#FF6600",
                    marginRight: 2,
                    fontFamily: "Montserrat",
                  }}
                >
                  Paternity Leave List
                </Typography>
                <Box
                  sx={{
                    flexGrow: 1,
                    height: 3,
                    background:
                      "linear-gradient(to right, #FF6600, transparent)",
                  }}
                />
                <Box>
                  <ExportToExcel
                    apiData={rows}
                    columnDefs={columns}
                    fileName={`StatMach_Paternity_Leave_Report`}
                  />
                </Box>
              </Box>

              <Box
                sx={{
                  height: 800,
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
                    sorting: {
                      sortModel: [
                        { field: "StartDate", sort: "asc" }, // Default sort by StartDate descending
                        { field: "Slot", sort: "desc" }, // Secondary sort by Slot descending
                        { field: "CrewID", sort: "desc" }, // Secondary sort by Slot descending
                      ],
                    },
                    pagination: {
                      pageSize: 25,
                    },
                  }}
                  sortingOrder={["asc", "desc"]}
                  pagination
                  pageSizeOptions={[10, 25, 50]}
                  autoPageSize
                  rowHeight={30}
                  disableSelectionOnClick
                  getRowClassName={getRowClassName}
                  sx={{
                    "& .MuiDataGrid-row": {
                      "&.legal-row": {
                        backgroundColor: "#e8f5e9 !important",
                        "&:hover": {
                          backgroundColor: "#c8e6c9 !important",
                        },
                        "& .MuiDataGrid-cell": {
                          color: "#2e7d32 !important",
                        },
                      },
                      "&.illegal-row": {
                        backgroundColor: "#ffebee !important",
                        "&:hover": {
                          backgroundColor: "#ffcdd2 !important",
                        },
                        "& .MuiDataGrid-cell": {
                          color: "#c62828 !important",
                        },
                      },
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
                      textAlign: "center",
                    },
                    "& .MuiDataGrid-cell": {
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      fontFamily: "Montserrat",
                      fontWeight: 500,
                    },
                  }}
                />
              </Box>
            </>
          )}
        </Box>
      </Grid>
    </Box>
  );
};

export default PaternityLeaveTable;
