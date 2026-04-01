import ReactApexChart from "react-apexcharts"; // Ensure "apexcharts" is installed in your project
import ChartWrapper from "./ChartWrapper";
import { Box, Dialog, DialogContent, DialogTitle } from "@mui/material";
import AirplaneLoader from "../Loader/AirplaneLoader";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";
import { useState } from "react";

const CrewFlightDutiesChart = ({ crewUtilizationData, loading }) => {
  const [openPopup, setOpenPopup] = useState(false); // State to control the dialog visibility
  const [popupData, setPopupData] = useState([]);
  const [dialogTitle, setDialogTitle] = useState(""); // Add state for dialog title
  const currentDate = new Date().toISOString().split("T")[0];
  // Filter data to include only "Crew On Leave" category
  const filteredData = (crewUtilizationData || []).filter(
    (item) => item.Category === "Crew On Flight Duty"
  );
  // Process the filtered data to generate chart data
  const processChartData = (data) => {
    const fleetTypes = [...new Set((data || []).map((item) => item.FleetType))];
    const ranks = [...new Set((data || []).map((item) => item.Rank))];

    const chartData = fleetTypes.map((fleet) => ({
      name: fleet,
      data: ranks.map(
        (rank) =>
          data.filter((item) => item.FleetType === fleet && item.Rank === rank)
            .length
      ),
    }));

    return { chartData, categories: ranks };
  };

  const { chartData, categories } = processChartData(filteredData);

  const getChartOptions = () => ({
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
      events: {
        dataPointSelection: (_, __, { seriesIndex, dataPointIndex }) => {
          // Ignore unused parameters
          const selectedFleet = chartData[seriesIndex].name;
          const selectedRank = categories[dataPointIndex];
          const selectedData = filteredData.filter(
            (item) =>
              item.FleetType === selectedFleet && item.Rank === selectedRank
          );
          setPopupData(selectedData);
          setDialogTitle(`(${selectedFleet} - ${selectedRank})`);
          setOpenPopup(true);
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        columnWidth: "50%",
        barHeight: "80%",
      },
    },
    colors: ["#00c1d4", "#FA6209", "#8e24aa", "#005FAA", "#1d8348"],
    dataLabels: {
      enabled: true,
      style: {
        fontFamily: "Montserrat",
        fontWeight: "bold",
      },
    },
    xaxis: {
      // Configuration for x-axis
      categories,
      stepSize: "1",
      labels: {
        show: false,
        style: {
          fontFamily: "Montserrat",
          fontWeight: "bold",
        },
      },
    },
    yaxis: {
      // Configuration for y-axis
      labels: {
        style: {
          fontFamily: "Montserrat",
          fontWeight: "bold",
        },
      },
    },
    legend: {
      position: "top",
      fontFamily: "Montserrat",
      fontWeight: "bold",
      labels: {
        useSeriesColors: true,
      },
    },
  });

  const columns = [
    { field: "ID", headerName: "ID", flex: 0.6 },
    { field: "CrewName", headerName: "Crew Name", flex: 1.6 },
    { field: "Category", headerName: "Category", flex: 0.8 },
    { field: "CrewStatus", headerName: "Crew Status", flex: 0.6 },
    { field: "Date", headerName: "Date", flex: 0.4 },
    { field: "FleetType", headerName: "Fleet Type", flex: 0.4 },
    // { field: "GroupCodes", headerName: "Group Codes", flex: 1 },
    { field: "Rank", headerName: "Rank", flex: 0.4 },
    { field: "Base", headerName: "Base", flex: 0.4 },
    { field: "activityTypeCode", headerName: "Roster Code", flex: 0.6 },
    { field: "FlightDetails", headerName: "Flight Details", flex: 1.6 },
  ];

  return (
    <>
      <ChartWrapper
        title="Flight Duty + Layovers"
        subtitle="Number of Flight Duty and Layover Days of Each Crew in the Date Range"
         filteredData={filteredData}
         show = {true}
         flightDetails = {true}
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
        open={openPopup} // Ensure the dialog opens based on state
        onClose={() => setOpenPopup(false)}
        maxWidth="xxl"
        fullWidth
      >
        <DialogTitle
          textAlign="center"
          fontFamily="Montserrat"
          fontWeight="bold"
          fontSize={20}
        >
          Total Crew on Flight Duties today: {dialogTitle}
          {/* Display the category name */}
          <Box flex={1} display="flex" justifyContent="flex-end">
            <ExportToExcel
              apiData={popupData}
              columnDefs={columns}
              fileName={`StatMach Crew on Flight Duties today: ${dialogTitle} ${currentDate}`}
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

export default CrewFlightDutiesChart;
