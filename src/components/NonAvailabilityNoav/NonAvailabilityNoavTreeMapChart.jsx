import { useEffect, useMemo, useState, useCallback } from "react";
import ReactApexChart from "react-apexcharts";
import {
  Box,
  CircularProgress,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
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
import { ExportToExcel } from "../ExportComponent";
import ExcelFilter from "../ExcelFilter";

const NonAvailabilityNoavTreeMapChart = ({
  filteredData,
  status,
  viewMode,
  tableData,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedData, setSelectedData] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const currentDate = new Date().toISOString().split("T")[0];

  const handleClose = () => {
    setOpen(false);
    setSelectedActivity(null);
    setSelectedData([]);
    setSortConfig({ key: null, direction: "asc" });
    setFilters({});
    setPage(0);
  };

  const handleClick = useCallback((event, chartContext, config) => {
    const clickedActivity =
      config.w.config.series[config.seriesIndex].data[config.dataPointIndex].x;
    setSelectedActivity(clickedActivity);
    setOpen(true);
  }, []);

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

  const options = useMemo(
    () => ({
      legend: { show: false },
      chart: {
        height: 350,
        type: "treemap",
        events: { dataPointSelection: handleClick },
      },
      colors: [
        "#3B93A5",
        "#F7B844",
        "#ADD8C7",
        "#EC3C65",
        "#CDD7B6",
        "#C1F666",
        "#D43F97",
        "#1E5D8C",
        "#421243",
        "#7F94B0",
        "#EF6537",
        "#C0ADDB",
        "#F08080",
        "#8A2BE2",
        "#FF7F50",
        "#FFD700",
        "#00FA9A",
        "#8B0000",
        "#00CED1",
        "#9400D3",
        "#5F9EA0",
        "#FF69B4",
        "#98FB98",
        "#FF4500",
        "#4682B4",
        "#7FFF00",
        "#DC143C",
        "#6495ED",
        "#F5DEB3",
        "#7B68EE",
        "#FF6347",
        "#008080",
        "#6A5ACD",
        "#8FBC8F",
        "#A52A2A",
        "#40E0D0",
        "#D2691E",
        "#BDB76B",
        "#00008B",
        "#FF00FF",
        "#00FF7F",
        "#BA55D3",
        "#DDA0DD",
        "#4B0082",
        "#CD5C5C",
        "#00BFFF",
        "#B8860B",
      ],
      plotOptions: {
        treemap: {
          distributed: true,
          enableShades: false,
          shadeIntensity: 0.4,
        },
      },
      dataLabels: {
        enabled: true,
        style: {
          fontSize: "16px",
          fontWeight: "bold",
          colors: ["#FFFFFF"],
          fontFamily: "Montserrat",
        },
        formatter: function (value, { seriesIndex, dataPointIndex, w }) {
          const data = w.config.series[seriesIndex].data[dataPointIndex];
          return viewMode === "count"
            ? `${data.x}: ${data.y}`
            : `${data.x}: ${data.percentage.toFixed(2)} %`;
        },
      },
    }),
    [viewMode, handleClick]
  );

  const { series, totalCount } = useMemo(() => {
    if (!filteredData?.length) {
      return {
        series: [{ data: [{ x: "No Data", y: 0, percentage: 0 }] }],
        totalCount: 0,
      };
    }

    // Aggregate data by Activity_Code
    const activityMap = filteredData.reduce((acc, item) => {
      const { Activity_Code, CrewCount, CrewPercentage } = item;
      if (Activity_Code) {
        if (!acc[Activity_Code]) {
          acc[Activity_Code] = { count: 0, percentage: 0 };
        }
        acc[Activity_Code].count += CrewCount || 0;
        acc[Activity_Code].percentage += CrewPercentage || 0;
      }
      return acc;
    }, {});

    // Format and sort data for the chart
    const formattedSeriesData = Object.entries(activityMap)
      .map(([activity, { count, percentage }]) => ({
        x: activity,
        y: viewMode === "count" ? count : percentage,
        percentage,
      }))
      .sort((a, b) => b.y - a.y);

    const total = formattedSeriesData.reduce(
      (sum, item) => sum + (viewMode === "count" ? item.y : item.percentage),
      0
    );

    return {
      series: [{ data: formattedSeriesData }],
      totalCount: total.toFixed(2),
    };
  }, [filteredData, viewMode]);

  useEffect(() => {
    if (selectedActivity && tableData) {
      const popupData = tableData.filter(
        (item) => item.Activity_Code === selectedActivity
      );
      setSelectedData(popupData);
    } else {
      setSelectedData([]);
    }
  }, [selectedActivity, tableData]);

  // Define columns for the table
  const columns = useMemo(
    () => [
      { field: "CrewID", headerName: "ID", flex: 1, type: "string" },
      { field: "CrewName", headerName: "Name", flex: 1, type: "string" },
      { field: "CrewBase", headerName: "Base", flex: 1, type: "string" },
      { field: "CrewRank", headerName: "Rank", flex: 1, type: "string" },
      {
        field: "CrewStatus_",
        headerName: "CrewStatus",
        flex: 1,
        type: "string",
      },
      { field: "CrewType", headerName: "CrewType", flex: 1, type: "string" },
      { field: "Fleet_Type", headerName: "Fleet", flex: 1, type: "string" },
      {
        field: "DutyStation",
        headerName: "DutyStation",
        flex: 1,
        type: "string",
      },
      {
        field: "Activity_Code",
        headerName: "ActivityCode",
        flex: 1,
        type: "string",
      },
      {
        field: "NOAV_Count",
        headerName: "NOAV Count",
        flex: 1,
        type: "number",
      },
    ],
    []
  );

  // Prepare rows for the table
  const rows = useMemo(() => {
    return selectedData.map((row, index) => ({
      id: index,
      CrewID: row.CrewID || "N/A",
      CrewName: row.CrewName || "N/A",
      CrewBase: row.CrewBase || "N/A",
      CrewRank: row.CrewRank || "N/A",
      CrewStatus_: row.CrewStatus_ || "N/A",
      CrewType: row.CrewType || "N/A",
      Fleet_Type: row.Fleet_Type || "N/A",
      DutyStation: row.DutyStation || "N/A",
      Activity_Code: row.Activity_Code || "N/A",
      NOAV_Count: row.NOAV_Count || 0,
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

  return (
    <Box
      sx={{
        boxShadow: 8,
        height: "30vh",
        width: "100%",
        alignItems: "center",
        padding: 1,
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        position: "relative",
        borderRadius: "20px",
      }}
    >
      <Typography
        variant="body2"
        sx={{
          position: "absolute",
          top: 3,
          left: 16,
          color: "#555",
          fontWeight: "bold",
        }}
      >
        Total: {totalCount}
      </Typography>
      {status === "loading" ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          <CircularProgress
            size={80}
            thickness={5}
            sx={{ color: "#c71b27ff" }}
          />
        </Box>
      ) : series[0]?.data[0]?.x === "No Data" && series[0]?.data[0]?.y === 0 ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          <Typography
            variant="h6"
            color="textSecondary"
            sx={{
              textAlign: "center",
              fontFamily: "Montserrat",
            }}
          >
            No Data Available
          </Typography>
        </Box>
      ) : (
        <ReactApexChart
          options={options}
          series={series}
          type="treemap"
          height="100%"
          width="100%"
        />
      )}
      <Dialog open={open} onClose={handleClose} maxWidth="xxl" fullWidth>
        <DialogTitle
          textAlign="center"
          fontFamily="Montserrat"
          fontWeight="bold"
          fontSize={24}
        >
          {`Non Availability: ${selectedActivity || "N/A"}`}
        </DialogTitle>
        <DialogContent sx={{ overflow: "hidden" }}>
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
                    borderColor: "#c71b27ff",
                  },
                }}
              >
                Reset Filters
              </Button>
            )}
            <ExportToExcel
              apiData={processedRows}
              columnDefs={columns}
              fileName={`StatMach_NA Distribution : ${
                selectedActivity || "N/A"
              } Report_${currentDate}`}
            />
          </Box>
          <TableContainer sx={{ maxHeight: 500, overflow: "auto", mt: 1 }}>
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
                        padding: "4px",
                        height: "30px",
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
                      height: "25px",
                    }}
                  >
                    {columns.map((column) => (
                      <TableCell
                        key={`${row.id}-${column.field}`}
                        sx={{
                          fontFamily: "Montserrat",
                          fontWeight: "medium",
                          fontSize: "0.7rem",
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
    </Box>
  );
};

export default NonAvailabilityNoavTreeMapChart;
