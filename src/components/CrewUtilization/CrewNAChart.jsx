import { useState } from "react";
import ChartWrapper from "./ChartWrapper";
import AirplaneLoader from "../Loader/AirplaneLoader";
import { Box, Dialog, DialogContent, DialogTitle } from "@mui/material";
import ReactApexChart from "react-apexcharts";
import { ExportToExcel } from "../ExportComponent";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";

const CrewNAChart = ({ crewUtilizationData, loading }) => {
  const [openPopup, setOpenPopup] = useState(false);
  const [popupData, setPopupData] = useState([]);
  const [dialogTitle, setDialogTitle] = useState(""); // Add state for dialog title
  const currentDate = new Date().toISOString().split("T")[0];

  // Filter data to include only "Crew Not Available" category
  const filteredData = (crewUtilizationData || []).filter(
    (item) => item.Category === "Crew Not Available"
  );
  // Define group mappings
  const groupMappings = filteredData.reduce((acc, item) => {
    if (item.GroupCodes && item.activityTypeCode) {
      if (!acc[item.GroupCodes]) {
        acc[item.GroupCodes] = [];
      }
      if (!acc[item.GroupCodes].includes(item.activityTypeCode)) {
        acc[item.GroupCodes].push(item.activityTypeCode);
      }
    }
    return acc;
  }, {});

  // Process the filtered data to generate chart data
  const processChartData = (data) => {
    const allFleetTypes = [...new Set(data.map((item) => item.FleetType || "Unknown"))];

    const countMap = {};
    allFleetTypes.forEach((fleet) => {
      countMap[fleet] = {};
      Object.keys(groupMappings).forEach((group) => {
        const count = data.filter(
          (item) =>
            (item.FleetType || "Unknown") === fleet &&
            groupMappings[group].includes(item.activityTypeCode)
        ).length;
        countMap[fleet][group] = count;
      });
    });

    const chartData = allFleetTypes.map((fleet) => ({
      name: fleet,
      data: Object.keys(groupMappings).map((group) => countMap[fleet][group] || 0),
    }));

    return {
      chartData,
      categories: Object.keys(groupMappings),
    };
  };

  const { chartData, categories } = processChartData(filteredData);

  const getChartOptions = () => ({
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
      events: {
        dataPointSelection: (_, __, config) => {
          const { seriesIndex, dataPointIndex } = config;
          const fleet = chartData[seriesIndex]?.name;
          const group = categories[dataPointIndex];

          const selectedData = filteredData.filter(
            (item) =>
              (item.FleetType || "Unknown") === fleet &&
              groupMappings[group]?.includes(item.activityTypeCode)
          );

          setPopupData(selectedData);
          setDialogTitle(group); // Set the dialog title to the selected category
          setOpenPopup(true);
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        columnWidth: "50%",
        barHeight: "85%",
        distributed: false,
      },
    },
    colors: ["#00c1d4", "#FA6209", "#8e24aa", "#005FAA", "#1d8348"],
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return val || "";
      },
      style: {
        fontSize: "12px",
        fontFamily: "Montserrat",
        fontWeight: "bold",
        colors: ["#fff"],
      },
    },
    xaxis: {
      categories,
      stepSize: "1",
      labels: {
        show: false,
        style: {
          fontSize: "12px",
          fontFamily: "Montserrat",
          fontWeight: "bold",
        },
      },
    },
    yaxis: {
      stepSize: "1",
      labels: {
        show: true,
        style: {
          fontSize: "12px",
          fontFamily: "Montserrat",
          fontWeight: "bold",
        },
      },
    },
    legend: {
      position: "top",
      fontSize: "12px",
      fontFamily: "Montserrat",
      fontWeight: "bold",
      markers: {
        width: 12,
        height: 12,
        radius: 12,
      },
      labels: {
        useSeriesColors: true,
      },
    },
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: function (val) {
          return val + " crew";
        },
      },
    },
  });

  const columns = [
    { field: "ID", headerName: "ID", flex: 0.6 },
    { field: "CrewName", headerName: "Crew Name", flex: 1.6 },
    // { field: "Category", headerName: "Category", flex: 1 },
    { field: "CrewStatus", headerName: "Crew Status", flex: 1 },
    { field: "Date", headerName: "Date", flex: 1 },
    { field: "FleetType", headerName: "Fleet Type", flex: 0.6 },
    // { field: "GroupCodes", headerName: "Group Codes", flex: 1 },
    { field: "Rank", headerName: "Rank", flex: 1 },
    { field: "Base", headerName: "Base", flex: 1 },
    { field: "activityTypeCode", headerName: "Roster Code", flex: 1 },
  ];

  return (
    <>
      <ChartWrapper
        title="Not Available"
        subtitle="Number of NA Days of Each Crew in the Date Range"
         filteredData={filteredData}
         show = {true}
      >
        {loading ? (
          <AirplaneLoader message="" />
        ) : (
          <Box sx={{ width: "100%", height: "100%" }}>
            <ReactApexChart
              options={getChartOptions()}
              series={chartData}
              type="bar"
              height="100%"
              width="100%"
            />
          </Box>
        )}
      </ChartWrapper>
      <Dialog
        open={openPopup}
        onClose={() => setOpenPopup(false)}
        aria-labelledby="crew-details-dialog"
        maxWidth="xxl"
        fullWidth
      >
        <DialogTitle
          textAlign="center"
          fontFamily="Montserrat"
          fontWeight="bold"
          fontSize={20}
        >
          Crew Not Available Details: {dialogTitle} {/* Display the category name */}
          <Box flex={1} display="flex" justifyContent="flex-end">
            <ExportToExcel
              apiData={popupData}
              columnDefs={columns}
              fileName={`StatMach Crew N/A Today ${dialogTitle} ${currentDate}`}
            />
          </Box>
        </DialogTitle>
        <DialogContent>
          <div style={{ height: 600, width: "100%" }}>
            <DataGrid
              rows={popupData.map((row) => ({ ...row, id: row.ID }))}
              columns={columns}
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
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CrewNAChart;
