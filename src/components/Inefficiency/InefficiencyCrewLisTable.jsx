import {
  Box,
  Typography,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TablePagination,
  Button,
} from "@mui/material";
import { useMemo, useState, useCallback } from "react";
import { ExportToExcel } from "../ExportComponent";
import ExcelFilter from "../ExcelFilter";

const columns = [
  {
    field: "ID",
    headerName: "ID",
    flex: 0.3,
    minWidth: 100,
    type: "string",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "Name",
    headerName: "Name",
    flex: 0.8,
    minWidth: 180,
    type: "string",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "CrewRank",
    headerName: "Rank",
    flex: 0.3,
    minWidth: 70,
    type: "string",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "FleetType",
    headerName: "Fleet",
    flex: 0.3,
    minWidth: 70,
    type: "string",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "CrewBase",
    headerName: "Base",
    flex: 0.3,
    minWidth: 70,
    type: "string",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "Actual_Hours",
    headerName: "ActualHours",
    flex: 0.4,
    minWidth: 70,
    type: "number",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "Published_Hours",
    headerName: "PublishedHours",
    flex: 0.4,
    minWidth: 70,
    type: "number",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "Deductions",
    headerName: "Deductions",
    flex: 0.3,
    minWidth: 70,
    type: "number",
    align: "start",
    headerAlign: "center",
  },
  {
    field: "Deficit",
    headerName: "Deficit",
    flex: 0.3,
    minWidth: 70,
    type: "number",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "PossibleReason",
    headerName: "PossibleReason",
    flex: 0.6,
    minWidth: 70,
    type: "string",
    align: "start",
    headerAlign: "start",
  },
  {
    field: "InefficiencyCost",
    headerName: "NetInefficiencyCost (₹)",
    flex: 0.5,
    minWidth: 70,
    type: "number",
    align: "start",
    headerAlign: "center",
  },
];

const InefficiencyCrewListTable = ({ crewListData = [], loading }) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  const currentDate = new Date().toISOString().split("T")[0];

  const transformedRows = useMemo(
    () =>
      crewListData.map((item, index) => ({
        id: item.ID || item.staffNo || `row-${index}`,
        ID: item.ID || "",
        Name: item.Name || "",
        CrewRank: item.CrewRank || "",
        FleetType: item.FleetType || "",
        CrewBase: item.CrewBase || "",
        Actual_Hours: item.Actual_Hours || 0,
        Published_Hours: item.Published_Hours || 0,
        Deductions: item.Deductions || 0,
        Deficit: item.Deficit || 0,
        PossibleReason: item.PossibleReason || "",
        InefficiencyCost: item.InefficiencyCost || 0,
        Month_Year: item.Month_Year || "",
      })),
    [crewListData]
  );

  const applyFilters = useCallback((data, filters) => {
    if (!data) return [];
    return data.filter((item) => {
      return Object.entries(filters).every(([column, filter]) => {
        if (!filter) return true;

        const value = item[column];
        if (filter.type === "value" && filter.values) {
          return filter.values.includes(value);
        }
        if (filter.type === "condition") {
          const { condition, value1, value2 } = filter;
          const numValue = parseFloat(value);
          const numValue1 = parseFloat(value1);
          const numValue2 = parseFloat(value2);

          switch (condition) {
            case "equals":
              return value === value1;
            case "notEqual":
              return value !== value1;
            case "greaterThan":
              return numValue > numValue1;
            case "greaterThanOrEqual":
              return numValue >= numValue1;
            case "lessThan":
              return numValue < numValue1;
            case "lessThanOrEqual":
              return numValue <= numValue1;
            case "between":
              return numValue >= numValue1 && numValue <= numValue2;
            case "contains":
              return String(value).toLowerCase().includes(value1.toLowerCase());
            case "doesNotContain":
              return !String(value)
                .toLowerCase()
                .includes(value1.toLowerCase());
            case "beginsWith":
              return String(value)
                .toLowerCase()
                .startsWith(value1.toLowerCase());
            case "endsWith":
              return String(value).toLowerCase().endsWith(value1.toLowerCase());
            default:
              return true;
          }
        }
        return true;
      });
    });
  }, []);

  const getFilteredAndSortedRows = useCallback(() => {
    let processedRows = transformedRows;

    processedRows = applyFilters(processedRows, filters);

    if (sortConfig.key) {
      processedRows.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        if (typeof aValue === "string") {
          return sortConfig.direction === "asc"
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        return sortConfig.direction === "asc"
          ? aValue - bValue
          : bValue - aValue;
      });
    }

    return processedRows;
  }, [transformedRows, sortConfig, filters, applyFilters]);

  const handleSort = (field) => {
    setSortConfig((prev) => ({
      key: field,
      direction:
        prev.key === field && prev.direction === "asc" ? "desc" : "asc",
    }));
    setPage(0);
  };

  const handleTableFilterChange = useCallback((column, filter) => {
    setFilters((prev) => ({
      ...prev,
      [column]: filter,
    }));
    setPage(0);
  }, []);

  const handleResetFilters = () => {
    setFilters({});
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const rows = getFilteredAndSortedRows();
  const paginatedRows = rows.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const styles = useMemo(
    () => ({
      tableHeader: {
        display: "flex",
        alignItems: "center",
        marginBottom: 2,
      },
      headerText: {
        fontWeight: "bold",
        color: "#c71b27ff",
        marginRight: 2,
        fontFamily: "Montserrat",
      },
      headerLine: {
        flexGrow: 1,
        height: 3,
        background: "linear-gradient(to right, #c71b27ff, transparent)",
      },
    }),
    []
  );

  const TableSkeleton = () => (
    <Box sx={{ width: "100%" }}>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        mb={3}
      >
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
          {Array.from({ length: 10 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rectangular"
              width={`${100 / 10}%`}
              height={40} // Reduced from 52
              sx={{ mx: 0.5, borderRadius: 1 }}
            />
          ))}
        </Box>
        {Array.from({ length: 8 }).map((_, rowIndex) => (
          <Box key={rowIndex} sx={{ display: "flex", mb: 1 }}>
            {Array.from({ length: 10 }).map((_, colIndex) => (
              <Skeleton
                key={colIndex}
                variant="text"
                width={`${100 / 10}%`}
                height={32} // Reduced from 40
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
          borderRadius: "4px",
          boxShadow: 3,
          padding: 3,
        }}
      >
        {loading ? (
          <TableSkeleton />
        ) : (
          <>
            <Box sx={styles.tableHeader}>
              <Typography variant="h5" sx={styles.headerText}>
                Inefficiency Crew List
              </Typography>
              <Box sx={styles.headerLine} />
              <Box flex={1} display="flex" justifyContent="flex-end" gap={1}>
                {Object.keys(filters).length > 0 && (
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleResetFilters}
                    sx={{
                      textTransform: "none",
                      fontWeight: "normal",
                      fontFamily: "Montserrat",
                      borderColor: "#c71b27ff",
                      color: "#c71b27ff",
                      "&:hover": {
                        backgroundColor: "rgba(255, 102, 0, 0.1)",
                        borderColor: "#c71b27ff",
                      },
                    }}
                  >
                    Reset Filters
                  </Button>
                )}
                <ExportToExcel
                  apiData={rows}
                  columnDefs={columns}
                  fileName={`Inefficiency_Crew_List_${currentDate}`}
                />
              </Box>
            </Box>
            <TableContainer
              sx={{ maxHeight: 750, boxShadow: 8, border: "1px solid #e0e0e0" }}
            >
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    {columns.map((column) => (
                      <TableCell
                        key={column.field}
                        sx={{
                          fontWeight: "bold",
                          fontFamily: "Montserrat",
                          backgroundColor: "#c71b27ff",
                          color: "#e0e0e0",
                          fontSize: "0.75rem", // Reduced from 1rem
                          padding: "4px 8px", // Reduced from 8px
                          height: "40px", // Reduced from 56px
                          width: `${column.flex * 10}%`,
                          borderRight: "1px solid #e0e0e0",
                          "&:last-child": { borderRight: "none" },
                          textAlign: column.headerAlign,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: column.headerAlign,
                          }}
                        >
                          <TableSortLabel
                            active={sortConfig.key === column.field}
                            direction={
                              sortConfig.key === column.field
                                ? sortConfig.direction
                                : "asc"
                            }
                            onClick={() => handleSort(column.field)}
                            sx={{
                              fontSize: "0.75rem",
                              color: "#e0e0e0",
                              "&.Mui-active": {
                                color: "white !important",
                              },
                              "&:hover": {
                                color: "white !important",
                                "& .MuiTableSortLabel-icon": {
                                  color: "white !important",
                                  opacity: 1,
                                },
                              },
                              "& .MuiTableSortLabel-icon": {
                                color:
                                  sortConfig.key === column.field
                                    ? "white !important"
                                    : "rgba(255,255,255,0.7) !important",
                                opacity:
                                  sortConfig.key === column.field ? 1 : 0.7,
                              },
                            }}
                          >
                            {column.headerName}
                          </TableSortLabel>
                          <ExcelFilter
                            column={column.field}
                            data={rows}
                            onFilterChange={handleTableFilterChange}
                            currentFilters={filters}
                            columnType={column.type}
                          />
                        </Box>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedRows.map((row, index) => (
                    <TableRow
                      key={row.id}
                      sx={{
                        backgroundColor:
                          index % 2 === 0
                            ? "rgba(224, 255, 255, 0.8)"
                            : "rgba(255, 224, 224, 0.8)",
                        height: "30px", // Reduced from 48px
                      }}
                    >
                      {columns.map((column) => (
                        <TableCell
                          key={column.field}
                          sx={{
                            fontFamily: "Montserrat",
                            fontWeight: "medium",
                            fontSize: "0.7rem", // Reduced from 0.9rem
                            padding: "2px 8px", // Reduced from 8px
                            borderRight: "1px solid #e0e0e0",
                            borderBottom: "1px solid #e0e0e0",
                            "&:last-child": { borderRight: "none" },
                            textAlign: column.align,
                          }}
                        >
                          {row[column.field] ?? "(empty)"}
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
              count={rows.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{ fontSize: "0.75rem" }} // Added to reduce pagination font size
            />
          </>
        )}
      </Box>
    </Box>
  );
};

export default InefficiencyCrewListTable;