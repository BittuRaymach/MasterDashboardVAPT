import { useCallback, useState, useMemo } from "react";
import {
  Box,
  Button,
  Skeleton,
  Table,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  Typography,
  TableContainer,
  TableSortLabel,
  TablePagination,
} from "@mui/material";
import { ExportToExcel } from "../ExportComponent";
import ExcelFilter from "../ExcelFilter";

const columns = [
  {
    field: "stafffNo",
    headerName: "Staff No",
    flex: 0.3,
    minWidth: 100,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "Name",
    headerName: "Name",
    flex: 0.8,
    minWidth: 180,
    align: "start",
    headerAlign: "center",
  },
  {
    field: "CrewRank",
    headerName: "Rank",
    flex: 0.5,
    minWidth: 70,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "FleetType",
    headerName: "Fleet Type",
    flex: 0.5,
    minWidth: 70,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "CrewBase",
    headerName: "Base",
    flex: 0.5,
    minWidth: 70,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "Actual_Hours",
    headerName: "Actual Hours",
    type: "number",
    flex: 0.5,
    minWidth: 70,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "Published_Hours",
    headerName: "Published Hours",
    type: "number",
    flex: 0.5,
    minWidth: 70,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "overTimeHours",
    headerName: "Overtime Hours",
    type: "number",
    flex: 0.5,
    minWidth: 70,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "overTimeCost",
    headerName: "Overtime Cost (₹)",
    type: "number",
    flex: 0.5,
    minWidth: 70,
    align: "center",
    headerAlign: "center",
  },
];

const OvertimeCrewLisTable = ({ crewListData = [], loading }) => {
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({});
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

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
          {Array.from({ length: 9 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rectangular"
              width={`${100 / 9}%`}
              height={52}
              sx={{ mx: 0.5, borderRadius: 1 }}
            />
          ))}
        </Box>
        {Array.from({ length: 8 }).map((_, rowIndex) => (
          <Box key={rowIndex} sx={{ display: "flex", mb: 1 }}>
            {Array.from({ length: 9 }).map((_, colIndex) => (
              <Skeleton
                key={colIndex}
                variant="text"
                width={`${100 / 9}%`}
                height={40}
                sx={{ mx: 0.5 }}
              />
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );

  const transformedRows = useMemo(
    () =>
      crewListData.map((item, index) => ({
        id: item.stafffNo || `row-${index}`,
        stafffNo: item.stafffNo || "",
        // id: item.ID || item.stafffNo || `row-${index}`,
        // ID: item.ID || "",
        Name: item.CrewName || "",
        CrewRank: item.CrewRank || "",
        FleetType: item.FleetType || "",
        CrewBase: item.CrewBase || "",
        Actual_Hours: item.Actual_Hours || 0,
        Published_Hours: item.Published_Hours || 0,
        overTimeHours: item.OverTime_Hours || 0,
        overTimeCost: item.OverTime_Total_Cost || 0,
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
                Overtime Crew List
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
                  apiData={transformedRows}
                  columnDefs={columns}
                  fileName="Overtime_Crew_List"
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
                        align="left"
                        sx={{
                          backgroundColor: "#c71b27ff",
                          color: "#e0e0e0",
                          fontFamily: "Montserrat",
                          fontWeight: "bold",
                          border: "1px solid #fff",
                          padding: "5px",
                          lineHeight: "1.2",
                          fontSize: "11px",
                          whiteSpace: "normal",
                          overflow: "hidden",
                          wordBreak: "break-word",
                          position: "relative",
                          width: column.width,
                          minWidth: column.width,
                          maxWidth: column.width,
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
                      key={`${row.id}-${index}`}
                      sx={{
                        backgroundColor:
                          index % 2 === 0
                            ? "rgba(255, 224, 224, 0.8)"
                            : "rgba(224, 255, 255, 0.8)",
                        "&:hover": {
                          backgroundColor:
                            index % 2 === 0
                              ? "rgba(255, 224, 224, 0.9)"
                              : "rgba(224, 255, 255, 0.9)",
                        },
                      }}
                    >
                      {columns.map((column) => (
                        <TableCell
                          key={`${column.field}-${row.id}`}
                          align="left"
                          sx={{
                            fontFamily: "Montserrat",
                            fontWeight: "medium",
                            border: "1px solid #ddd",
                            padding: "4px",
                            lineHeight: "1.5",
                            fontSize: "12px",
                            width: column.width,
                            minWidth: column.width,
                            maxWidth: column.width,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row[column.field] || "-"}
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

export default OvertimeCrewLisTable;
