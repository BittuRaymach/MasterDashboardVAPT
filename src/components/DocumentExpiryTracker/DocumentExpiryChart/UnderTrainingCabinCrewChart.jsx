import ReactApexChart from "react-apexcharts";
import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  TableSortLabel,
  TableBody,
  TablePagination,
  Table,
} from "@mui/material";
import { ExportToExcel } from "../../ExportComponent";
import { format, addMonths, parse } from "date-fns";
import AirplaneLoader from "../../Loader/AirplaneLoader";
import ExcelFilter from "../../ExcelFilter";

const parseDate = (dateString) => {
  try {
    if (!dateString) return null;

    // Handle dd-mm-yyyy format
    if (dateString.includes("-")) {
      return parse(dateString, "dd-MM-yyyy", new Date());
    }

    return new Date(dateString);
  } catch {
    console.warn(`Invalid date format: ${dateString}`);
    return null;
  }
};

const formatDisplayDate = (dateString) => {
  try {
    if (!dateString) return "N/A";
    // If date is already in dd-mm-yyyy format, return as is
    if (dateString.match(/^\d{2}-\d{2}-\d{4}$/)) {
      return dateString;
    }
    const date = parseDate(dateString);
    if (!date) return "Invalid Date";
    return format(date, "dd-MM-yyyy");
  } catch {
    return dateString; // Return original string if formatting fails
  }
};

const UnderTrainingCabinCrewChart = ({ filteredData, statsToggle, status }) => {
  const [categories, setCategories] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedData, setSelectedData] = useState([]);
  const [dialogTitle, setDialogTitle] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const currentDate = new Date().toISOString().split("T")[0];

  const categorizeData = useCallback(
    (data, crewType) => {
      const initialCategoryState = {
        asOnToday: 0,
        currentMonth: 0,
        currentMonthPlusOne: 0,
        currentMonthPlusTwo: 0,
        currentMonthPlusThree: 0,
      };

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      data.forEach((item) => {
        if (item.CrewType !== crewType) return;
        if (item.RankCode !== "TRCC") return;

        const expiryDate = parseDate(item.ExpiryDate);
        if (!expiryDate) return;

        const isOperational =
          (statsToggle === "operational" &&
            (item.DocType === "ATPL" || item.DocType === "CPL") &&
            ["NTS_LIC_ME", "NTS_LIC"].includes(item.CurrentRosterCode)) ||
          (item.DocType === "IREND" &&
            ["IR_EXP"].includes(item.CurrentRosterCode)) ||
          (item.DocType === "AEP" &&
            ["AEP_EXPIRE", "NO_AEP", "PNAP", "NAP"].includes(
              item.CurrentRosterCode
            )) ||
          (item.DocType === "FATA" &&
            ["FATA"].includes(item.CurrentRosterCode));

        const isOverall = statsToggle === "overall";
        const isValidDoc = item.DocStatus !== "Not Issued";

        if (isValidDoc && (isOperational || isOverall)) {
          const nextMonthStart = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            1
          );
          const twoMonthsStart = new Date(
            today.getFullYear(),
            today.getMonth() + 2,
            1
          );
          const threeMonthsStart = new Date(
            today.getFullYear(),
            today.getMonth() + 3,
            1
          );
          const fourMonthsStart = new Date(
            today.getFullYear(),
            today.getMonth() + 4,
            1
          );

          if (expiryDate <= today) {
            initialCategoryState.asOnToday++;
          } else if (expiryDate < nextMonthStart) {
            initialCategoryState.currentMonth++;
          } else if (expiryDate < twoMonthsStart) {
            initialCategoryState.currentMonthPlusOne++;
          } else if (expiryDate < threeMonthsStart) {
            initialCategoryState.currentMonthPlusTwo++;
          } else if (expiryDate < fourMonthsStart) {
            initialCategoryState.currentMonthPlusThree++;
          }
        }
      });

      return initialCategoryState;
    },
    [statsToggle]
  );

  useEffect(() => {
    const lineReleasedFlightDeck = categorizeData(filteredData, "CC");
    const today = new Date();
    setCategories([
      "As on today",
      format(today, "MMMM"),
      format(addMonths(today, 1), "MMMM"),
      format(addMonths(today, 2), "MMMM"),
      format(addMonths(today, 3), "MMMM"),
    ]);
    setChartData([
      {
        name: "Document Count",
        data: [
          lineReleasedFlightDeck.asOnToday,
          lineReleasedFlightDeck.currentMonth,
          lineReleasedFlightDeck.currentMonthPlusOne,
          lineReleasedFlightDeck.currentMonthPlusTwo,
          lineReleasedFlightDeck.currentMonthPlusThree,
        ],
      },
    ]);
  }, [filteredData, statsToggle, categorizeData]);

  const handleBarClick = (_, __, { dataPointIndex, seriesIndex }) => {
    const category = categories[dataPointIndex];
    const seriesName = chartData[seriesIndex].name;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    const selectedItems = filteredData.filter((item) => {
      if (item.CrewType !== "CC") return false;
      if (item.RankCode !== "TRCC") return false;

      const expiryDate = parseDate(item.ExpiryDate);
      if (!expiryDate) return false;

      const expiryEnd = new Date(expiryDate);
      expiryEnd.setHours(23, 59, 59, 999);

      const isOperational =
        statsToggle === "operational" &&
        (((item.DocType === "ATPL" || item.DocType === "CPL") &&
          ["NTS_LIC_ME", "NTS_LIC"].includes(item.CurrentRosterCode)) ||
          (item.DocType === "IREND" &&
            ["IR_EXP"].includes(item.CurrentRosterCode)) ||
          (item.DocType === "AEP" &&
            ["AEP_EXPIRE", "NO_AEP", "PNAP", "NAP"].includes(
              item.CurrentRosterCode
            )) ||
          (item.DocType === "FATA" &&
            ["FATA"].includes(item.CurrentRosterCode)));

      const isOverall = statsToggle === "overall";
      const isValidDoc = item.DocStatus !== "Not Issued";

      if (!isValidDoc || !(isOperational || isOverall)) return false;

      // Get the first day of next month
      const nextMonthStart = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        1
      );
      // Get the first day two months ahead
      const twoMonthsStart = new Date(
        today.getFullYear(),
        today.getMonth() + 2,
        1
      );
      // Get the first day three months ahead
      const threeMonthsStart = new Date(
        today.getFullYear(),
        today.getMonth() + 3,
        1
      );
      // Get the first day four months ahead
      const fourMonthsStart = new Date(
        today.getFullYear(),
        today.getMonth() + 4,
        1
      );

      if (category === "As on today") {
        return expiryEnd <= todayEnd;
      } else if (category === format(today, "MMMM")) {
        return expiryEnd > todayEnd && expiryDate < nextMonthStart;
      } else if (category === format(addMonths(today, 1), "MMMM")) {
        return expiryDate >= nextMonthStart && expiryDate < twoMonthsStart;
      } else if (category === format(addMonths(today, 2), "MMMM")) {
        return expiryDate >= twoMonthsStart && expiryDate < threeMonthsStart;
      } else if (category === format(addMonths(today, 3), "MMMM")) {
        return expiryDate >= threeMonthsStart && expiryDate < fourMonthsStart;
      }
      return false;
    });

    setSelectedData(selectedItems);
    setDialogTitle(seriesName);
    setOpen(true);
  };

  // Handle sort request
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Handle filter change
  const handleFilterChange = (column, filter) => {
    setFilters((prev) => ({
      ...prev,
      [column]: filter,
    }));
  };

  // Handle reset filters
  const handleResetFilters = () => {
    setFilters({});
  };

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const chartOptions = {
    chart: {
      type: "bar",
      height: "100%",
      stacked: false,
      toolbar: { show: false },
      events: {
        dataPointSelection: handleBarClick,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        borderRadius: 4,
        barHeight: "75%",
        fontFamily: "montserrat",
        distributed: true, // Enable different colors for each bar
      },
    },
    xaxis: {
      categories: categories,
      labels: {
        style: {
          fontSize: "12px",
          fontWeight: "bold",
          fontFamily: "montserrat",
        },
      },
    },
    yaxis: {
      show: false,
      labels: {
        style: {
          fontSize: "12px",
          fontWeight: "bold",
          fontFamily: "montserrat",
        },
      },
      min: 0,
      max: Math.max(...(chartData[0]?.data || [0])) + 2, // Dynamic max value based on data
      forceNiceScale: true,
    },
    colors: ["#00c1d4", "#005FAA", "#FA6209", "#8e24aa", "#1d8348"], // Array of colors for bars
    dataLabels: {
      enabled: true,
      style: {
        fontSize: "16px",
        colors: ["#FFFFFF"],
        fontFamily: "montserrat",
      },
    },
    grid: { borderColor: "#EDEDED" },
    tooltip: { theme: "light" },
  };

  // Define columns for the table
  const columns = useMemo(
    () => [
      { field: "ID", headerName: "ID", flex: 1, type: "string" },
      { field: "Name", headerName: "Name", flex: 1, type: "string" },
      { field: "DocType", headerName: "Doc Type", flex: 1, type: "string" },
      { field: "CrewType", headerName: "Crew Type", flex: 1, type: "string" },
      {
        field: "CrewStatus",
        headerName: "Crew Status",
        flex: 1,
        type: "string",
      },
      { field: "Base", headerName: "Base", flex: 1, type: "string" },
      { field: "FleetType", headerName: "Fleet", flex: 1, type: "string" },
      { field: "RankCode", headerName: "RankCode", flex: 1, type: "string" },
      { field: "DOJ", headerName: "DOJ", flex: 1, type: "string" },
      { field: "DocStatus", headerName: "Doc Status", flex: 1, type: "string" },
      { field: "DocNo", headerName: "Doc No.", flex: 1, type: "string" },
      { field: "IssueDate", headerName: "Issue Date", flex: 1, type: "string" },
      { field: "RenewalDate", headerName: "Renewal Date", flex: 1, type: "string" },
      {
        field: "ExpiryDate",
        headerName: "Expiry Date",
        flex: 1,
        type: "string",
      },
      {
        field: "employmentEndDate",
        headerName: "Employment End Date",
        flex: 1,
        type: "string",
      },
      { field: "Delta", headerName: "Delta", flex: 1, type: "string" },
      {
        field: "CurrentRosterCode",
        headerName: "Roster Code",
        flex: 1,
        type: "string",
      },
    ],
    []
  );

  // Prepare rows for the table
  const rows = useMemo(() => {
    return selectedData.map((row, index) => ({
      id: index,
      ID: row.ID,
      Name: row.Name,
      Base: row.Base,
      RankCode: row.RankCode,
      DOJ: formatDisplayDate(row.DOJ),
      CrewStatus: row.CrewStatus,
      CrewType: row.CrewType,
      DocStatus: row.DocStatus,
      FleetType: row.FleetType,
      DocType: row.DocType,
      DocNo: row.DocNo,
      IssueDate: formatDisplayDate(row.IssueDate),
      RenewalDate: formatDisplayDate(row.RenewalDate),
      ExpiryDate: formatDisplayDate(row.ExpiryDate),
      employmentEndDate: formatDisplayDate(row.EmploymentEnd),
      Delta: row.Delta,
      CurrentRosterCode: row.CurrentRosterCode,
    }));
  }, [selectedData]);

  // Apply sorting and filtering to the rows
  const processedRows = useMemo(() => {
    let result = [...rows];

    // Apply filters
    Object.entries(filters).forEach(([column, filter]) => {
      if (filter && filter.values && filter.values.length > 0) {
        result = result.filter((row) => filter.values.includes(row[column]));
      }
    });

    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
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

    return result;
  }, [rows, filters, sortConfig]);

  // Pagination
  const paginatedRows = useMemo(() => {
    return processedRows.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage
    );
  }, [processedRows, page, rowsPerPage]);

  if (status === "loading") {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="315px"
      >
        <AirplaneLoader message="" />
      </Box>
    );
  }

  const hasData = chartData.some((series) =>
    series.data.some((value) => value > 0)
  );

  return (
    <>
      {hasData ? (
        <ReactApexChart
          options={chartOptions}
          series={chartData}
          type="bar"
          height="250"
        />
      ) : (
        <Box
          height="315px"
          style={{
            textAlign: "center",
            paddingTop: "100px",
            color: "#6E759F",
            fontFamily: "montserrat",
            fontWeight: "bold",
          }}
        >
          No data available
        </Box>
      )}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="xxl"
        fullWidth
      >
        <DialogTitle
          textAlign="center"
          fontFamily="Montserrat"
          fontWeight="bold"
          fontSize={20}
        >
          Under Training Cabin Crew - Expired {dialogTitle}
          <Box
            flex={1}
            display="flex"
            justifyContent="flex-end"
            alignItems="center"
            gap={1}
          >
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
                    borderColor: "#FF6600",
                  },
                }}
              >
                Reset Filters
              </Button>
            )}
            <ExportToExcel
              apiData={processedRows}
              columnDefs={columns}
              fileName={`StatMach_UT CC - Expired ${dialogTitle} ${currentDate}`}
            />
          </Box>
        </DialogTitle>
        <DialogContent>
          <TableContainer sx={{ maxHeight: 600, overflow: "auto" }}>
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
                        color: "white",
                        fontSize: "0.7rem",
                        padding: "8px",
                        height: "56px",
                        borderRight: "1px solid #e0e0e0",
                        "&:last-child": { borderRight: "none" },
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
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
                            color: "white !important",
                            "&.Mui-active": {
                              color: "white !important",
                            },
                            "&:hover": {
                              color: "white !important",
                            },
                            "& .MuiTableSortLabel-icon": {
                              color: "white !important",
                              opacity: 0.5,
                              "&.Mui-active": {
                                color: "white !important",
                                opacity: 1,
                              },
                              "&:hover": {
                                color: "white !important",
                                opacity: 0.8,
                              },
                            },
                          }}
                        >
                          {column.headerName}
                        </TableSortLabel>
                        <ExcelFilter
                          column={column.field}
                          data={rows}
                          onFilterChange={handleFilterChange}
                          currentFilters={filters}
                          columnType={column.type}
                        />
                      </Box>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRows.map((row) => (
                  <TableRow
                    key={row.id}
                    sx={{
                      backgroundColor:
                        row.id % 2 === 0
                          ? "rgba(255, 224, 224, 0.8)"
                          : "rgba(224, 255, 255, 0.8)",
                      height: "30px",
                    }}
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={`${row.id}-${column.field}`}
                        sx={{
                          fontFamily: "Montserrat",
                          fontWeight: "medium",
                          fontSize: "0.75rem",
                          padding: "4px",
                          borderRight: "1px solid #e0e0e0",
                          borderBottom: "1px solid #e0e0e0",
                          "&:last-child": { borderRight: "none" },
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
            count={processedRows.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ fontFamily: "Montserrat" }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UnderTrainingCabinCrewChart;
