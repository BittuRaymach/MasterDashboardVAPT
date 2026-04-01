// import ReactApexChart from "react-apexcharts";
// import ChartWrapper from "./ChartWrapper";
// import { Box, Dialog, DialogContent, DialogTitle } from "@mui/material";
// import AirplaneLoader from "../Loader/AirplaneLoader";
// import { useState } from "react";
// import { DataGrid, GridToolbar } from "@mui/x-data-grid";
// import { ExportToExcel } from "../ExportComponent";


// const CrewDHChart = ({ crewUtilizationData, loading }) => {
//   const [openPopup, setOpenPopup] = useState(false);
//   const [popupData, setPopupData] = useState([]);
//   const [dialogTitle, setDialogTitle] = useState("");
//   const currentDate = new Date().toISOString().split("T")[0];
//   // Filter only Crew Doing DH
//   const filteredData = (crewUtilizationData || []).filter(
//     (item) => item.Category === "Crew Doing DH"
//   );

//   const colors = [
//     "#1E88E5", "#FF5252", "#4CAF50", "#FFA726", "#9C27B0", "#FFC107"
//   ];

//   // Unique Rank labels & Fleet Types
//   const labels = Array.from(new Set(filteredData.map((item) => item?.Rank)));
//   const fleetTypes = Array.from(new Set(filteredData.map((item) => item?.FleetType)));

//   // Prepare chart data by FleetType
//   const chartData = {};
//   fleetTypes.forEach((fleet) => {
//     const fleetData = filteredData.filter((item) => item.FleetType === fleet);
//     const rankCounts = {};
//     labels.forEach((label) => {
//       rankCounts[label] = fleetData.filter((item) => item.Rank === label).length;
//     });
//     chartData[fleet] = labels.map((label) => rankCounts[label] || 0);
//   });

//   // Chart options with dynamic event for each fleet
//   const getChartOptions = (fleet, series) => ({
//     chart: {
//       type: "pie",
//       toolbar: { show: false },
//       events: {
//         dataPointSelection: (event, chartContext, config) => {
//           const rank = labels[config.dataPointIndex];
//           const selectedData = filteredData.filter(
//             (item) => item.FleetType === fleet && item.Rank === rank
//           );
//           setPopupData(selectedData);
//           setDialogTitle(`${rank} - ${fleet}`);
//           setOpenPopup(true);
//         },
//       },
//     },
//     title: {
//       text: fleet,
//       align: "center",
//       style: {
//         fontSize: "14px",
//         fontFamily: "Montserrat",
//         fontWeight: 600,
//       },
//     },
//     labels: labels,
//     colors: colors.slice(0, labels.length),
//     dataLabels: {
//       enabled: true,
//       formatter: (val, opts) => {
//         const count = series[opts.seriesIndex];
//         return `${count}`;
//       },
//       style: {
//         fontSize: "12px",
//         fontFamily: "Montserrat",
//         fontWeight: 500,
//       },
//     },
//     legend: {
//       show: true,
//       position: "right",
//       fontSize: "12px",
//       fontFamily: "Montserrat",
//       horizontalAlign: "center",
//     },
//     responsive: [
//       {
//         breakpoint: 480,
//         options: {
//           chart: { width: 200 },
//           legend: { position: "bottom" },
//         },
//       },
//     ],
//   });

//   const columns = [
//     { field: "ID", headerName: "ID", flex: 0.6 },
//     { field: "CrewName", headerName: "Crew Name", flex: 1.6 },
//     { field: "Category", headerName: "Category", flex: 1 },
//     { field: "CrewStatus", headerName: "Crew Status", flex: 1 },
//     { field: "Date", headerName: "Date", flex: 1 },
//     { field: "FleetType", headerName: "Fleet Type", flex: 0.6 },
//     { field: "Rank", headerName: "Rank", flex: 1 },
//     { field: "activityTypeCode", headerName: "Roster Code", flex: 1 },
//   ];
//   return (
//     <>
//       <ChartWrapper
//         title="Crew Doing DH Today"
//         subtitle={`Total DH Crew today : ${filteredData.length}`}
//       >
//         {loading ? (
//           <AirplaneLoader message="" />
//         ) : (
//           <Box
//             sx={{
//               display: "flex",
//               height: "100%",
//               width: "100%",
//               gap: 1,
//               "& > div": {
//                 flex: 1,
//               minWidth: 0, // Prevent flex items from overflowing
//               },
//             }}
//           >
//             {Object.keys(chartData).map((fleet) => (
//               <Box key={fleet}>
//                 <ReactApexChart
//                      options={getChartOptions(fleet, chartData[fleet])}
//                   series={chartData[fleet]}
//                   type="pie"
//                   height="100%"
//                   width="100%"
//                 />
//               </Box>
//             ))}
//           </Box>
//         )}
//       </ChartWrapper>
//       <Dialog
//         open={openPopup}
//         onClose={() => setOpenPopup(false)}
//         aria-labelledby="crew-details-dialog"
//         maxWidth="xxl"
//         fullWidth
//       >
//         <DialogTitle
//           textAlign="center"
//           fontFamily="Montserrat"
//           fontWeight="bold"
//           fontSize={20}
//         >
//           Crew Doing DH Today: {dialogTitle}
//           <Box flex={1} display="flex" justifyContent="flex-end">
//             <ExportToExcel
//               apiData={popupData}
//               columnDefs={columns}
//               fileName={`StatMach Crew Doing DH Today ${dialogTitle} ${currentDate}`}
//             />
//           </Box>
//         </DialogTitle>
//         <DialogContent>
//           <div style={{ height: 600, width: "100%" }}>
//             <DataGrid
//               rows={popupData.map((row) => ({ ...row, id: row.ID }))}
//               columns={columns}
//               disableRowSelectionOnClick
//               slots={{ toolbar: GridToolbar }}
//               sx={{
//                 "& .MuiDataGrid-row:nth-of-type(odd)": {
//                   backgroundColor: "rgba(255, 224, 224, 0.8)",
//                   fontFamily: "Montserrat",
//                   fontWeight: "medium",
//                 },
//                 "& .MuiDataGrid-row:nth-of-type(even)": {
//                   backgroundColor: "rgba(224, 255, 255, 0.8)",
//                   fontFamily: "Montserrat",
//                   fontWeight: "medium",
//                 },
//                 "& .MuiDataGrid-columnHeader": {
//                   fontWeight: "bold",
//                   fontFamily: "Montserrat",
//                   backgroundColor: "#FF6322",
//                   color: "white",
//                 },
//               }}
//             />
//           </div>
//         </DialogContent>
//       </Dialog>
//     </>
//   );
// };
// export default CrewDHChart;




import ReactApexChart from "react-apexcharts"; // Ensure "apexcharts" is installed in your project
import ChartWrapper from "./ChartWrapper";
import { Box, Dialog, DialogContent, DialogTitle } from "@mui/material";
import AirplaneLoader from "../Loader/AirplaneLoader";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { ExportToExcel } from "../ExportComponent";
import { useState } from "react";

const CrewDHChart = ({ crewUtilizationData, loading }) => {
  const [openPopup, setOpenPopup] = useState(false); // State to control the dialog visibility
  const [popupData, setPopupData] = useState([]);
  const [dialogTitle, setDialogTitle] = useState(""); // Add state for dialog title
  const currentDate = new Date().toISOString().split("T")[0];
  // Filter data to include only "Crew On Leave" category
  const filteredData = (crewUtilizationData || []).filter(
    (item) => item.Category === "Crew Doing DH"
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
    { field: "Category", headerName: "Category", flex: 1 },
    { field: "CrewStatus", headerName: "Crew Status", flex: 1 },
    { field: "Date", headerName: "Date", flex: 1 },
    { field: "FleetType", headerName: "Fleet Type", flex: 0.6 },
    // { field: "GroupCodes", headerName: "Group Codes", flex: 1 },
    { field: "Rank", headerName: "Rank", flex: 1 },
    { field: "Base", headerName: "Base", flex: 1 },
    { field: "activityTypeCode", headerName: "Roster Code", flex: 1 },
    { field: "FlightDetails", headerName: "Flight Details", flex: 1.6 },
  ];

  return (
    <>
      <ChartWrapper
        title= "Deadheading"
        subtitle= "Number of Deadheading Days of Each Crew in the Date Range"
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
           Crew Doing DH Today: {dialogTitle}
          {/* Display the category name */}
          <Box flex={1} display="flex" justifyContent="flex-end">
            <ExportToExcel
              apiData={popupData}
              columnDefs={columns}
              fileName={`StatMach Crew Doing DH Today ${dialogTitle} ${currentDate}`}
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

export default CrewDHChart;
