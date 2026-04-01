import { useState } from "react";
import ReactApexChart from "react-apexcharts";
import ChartWrapper from "./ChartWrapper";
import { Box, Dialog, DialogTitle, DialogContent } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import AirplaneLoader from "../Loader/AirplaneLoader";
import { ExportToExcel } from "../ExportComponent";

const CrewNotUsedChart = ({ crewUtilizationData, loading }) => {
  const [openPopup, setOpenPopup] = useState(false);
  const [popupData, setPopupData] = useState([]);
  const currentDate = new Date().toISOString().split("T")[0];
  const [dialogTitle, setDialogTitle] = useState(""); 

  const filteredData = (crewUtilizationData || []).filter(
    (item) => item.Category === "Crew Not Being Used"
  );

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
        dataPointSelection: (event, chartContext, config) => {
          const { seriesIndex, dataPointIndex } = config;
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
        title="No Utilization"
        subtitle="Number of Zero Utilization Days of Each Crew in the Date Range"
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
                Crew Not Available Details: {dialogTitle}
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

export default CrewNotUsedChart;