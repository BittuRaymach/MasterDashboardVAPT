import { useState } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TableSortLabel,
} from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { KeyboardArrowUp, KeyboardArrowDown } from "@mui/icons-material";

// Updated column definitions with selection properties
export const defaultColumns = [
  {
    field: "Crew ID",
    headerName: "ID",
    width: 120,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "Select at least 1 Selectable Column",
  },
  {
    field: "Crew Name",
    headerName: "Name",
    width: 180,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Rank",
    headerName: "Rank",
    width: 120,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Fleet Type",
    headerName: "Fleet",
    width: 120,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Base",
    headerName: "Base",
    width: 120,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Designation",
    headerName: "CrewStatus",
    width: 150,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Duty",
    headerName: "Duty",
    width: 120,
    defaultColumn: false,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Duty Date",
    headerName: "DutyDate",
    width: 120,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Role",
    headerName: "Role",
    width: 120,
    defaultColumn: false,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Sector",
    headerName: "Sector",
    width: 120,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Duty Station",
    headerName: "DutyStation",
    width: 120,
    defaultColumn: false,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Flight Number",
    headerName: "FlightNumber",
    width: 120,
    defaultColumn: false,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "Duration",
    headerName: "Duration",
    width: 120,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
  // {
  //   field: "Duration_HHMM",
  //   headerName: "Duration_HHMM",
  //   width: 120,
  //   defaultColumn: true,
  //   selectableColumn: false,
  //   remarks: "",
  // },
  {
    field: "Training Role",
    headerName: "TrainingRole",
    width: 120,
    defaultColumn: false,
    selectableColumn: true,
    remarks: "",
  },
  {
    field: "ATD",
    headerName: "ATD",
    width: 120,
    defaultColumn: true,
    selectableColumn: false,
    remarks: "",
  },
  {
    field: "ATA",
    headerName: "ATA",
    width: 120,
    defaultColumn: true,
    selectableColumn: false,
    remarks: "",
  },
  {
    field: "Roster Code",
    headerName: "RosterCode",
    width: 120,
    defaultColumn: true,
    selectableColumn: true,
    remarks: "",
  },
];

// Get default selected columns (defaultColumn = 1)
export const DEFAULT_VISIBLE_COLUMNS = defaultColumns
  .filter((col) => col.defaultColumn)
  .map((col) => col.field);

// Get selectable columns (selectableColumn = 1)
export const SELECTABLE_COLUMNS = defaultColumns
  .filter((col) => col.selectableColumn)
  .map((col) => col.field);

const ReportListTable = ({ data, sortModel, onSortModelChange }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (field) => {
    const isAsc = sortModel[0]?.field === field && sortModel[0]?.sort === "asc";
    onSortModelChange([{ field, sort: isAsc ? "desc" : "asc" }]);
  };

  // Sort data if sortModel is provided
  const sortedData = [...data];
  if (sortModel && sortModel.length > 0) {
    const { field, sort } = sortModel[0];
    sortedData.sort((a, b) => {
      if (a[field] < b[field]) return sort === "asc" ? -1 : 1;
      if (a[field] > b[field]) return sort === "asc" ? 1 : -1;
      return 0;
    });
  }

  // Paginate data
  const paginatedData = sortedData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        p={3}
        height="100%"
        sx={{
          backgroundColor: "#fff",
          borderRadius: 2,
          boxShadow: 1,
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 48, color: "#f85a3e", mb: 2 }} />
        <Typography
          variant="h6"
          sx={{
            fontFamily: "Montserrat",
            color: "#666",
            textAlign: "center",
          }}
        >
          No data available. Please select filters and click Apply to fetch
          data.
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        height: "42vh",
        fontFamily: "Montserrat",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#fff",
        borderRadius: 2,
        overflow: "hidden",
        boxShadow: 1,
      }}
    >
      <TableContainer component={Paper} sx={{ flexGrow: 1, overflow: "auto" }}>
        <Table
          stickyHeader
          aria-label="sticky table"
          sx={{
            border: "1px solid #e0e0e0",
            fontFamily: "Montserrat",
            fontSize: "12px", // Smaller font like Excel
          }}
        >
          <TableHead>
            <TableRow>
              {defaultColumns.map((column) => (
                <TableCell
                  key={column.field}
                  style={{
                    width: column.width,
                    fontWeight: "bold",
                    fontFamily: "Montserrat",
                    backgroundColor: "#ff6322",
                    color: "white",
                    fontSize: "12px", // Smaller font like Excel
                    padding: "6px 8px", // Reduced padding
                    border: "1px solid #e0e0e0",
                    whiteSpace: "nowrap",
                  }}
                >
                  <TableSortLabel
                    active={sortModel[0]?.field === column.field}
                    direction={sortModel[0]?.sort || "asc"}
                    onClick={() => handleSort(column.field)}
                    IconComponent={() => {
                      if (sortModel[0]?.field === column.field) {
                        return sortModel[0]?.sort === "asc" ? (
                          <KeyboardArrowUp style={{ color: "white" }} />
                        ) : (
                          <KeyboardArrowDown style={{ color: "white" }} />
                        );
                      }
                      return null;
                    }}
                    sx={{
                      fontFamily: "Montserrat",
                      fontSize: "12px",
                      "& .MuiTableSortLabel-icon": {
                        fontSize: "16px",
                      },
                    }}
                  >
                    {column.headerName}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row, index) => (
              <TableRow
                key={row["Crew ID"] || index}
                sx={{
                  backgroundColor:
                    index % 2 === 0
                      ? "rgba(255, 224, 224, 0.8)"
                      : "rgba(224, 255, 255, 0.8)",
                  fontFamily: "Montserrat",
                  fontWeight: "medium",
                  "&:hover": {
                    backgroundColor:
                      index % 2 === 0
                        ? "rgba(255, 224, 224, 1)"
                        : "rgba(224, 255, 255, 1)",
                  },
                }}
              >
                {defaultColumns.map((column) => (
                  <TableCell
                    key={column.field}
                    style={{
                      fontFamily: "Montserrat",
                      fontSize: "12px", // Smaller font like Excel
                      padding: "4px 8px", // Reduced padding like Excel
                      border: "1px solid #e0e0e0",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: column.width,
                    }}
                  >
                    {row[column.field] || "N/A"}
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
        count={data.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          fontFamily: "Montserrat",
          fontSize: "12px",
          border: "1px solid #e0e0e0",
          borderTop: "none",
          "& .MuiTablePagination-toolbar": {
            fontSize: "12px",
            fontFamily: "Montserrat",
          },
          "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
            {
              fontSize: "12px",
              fontFamily: "Montserrat",
            },
        }}
      />
    </Box>
  );
};

export default ReportListTable;
