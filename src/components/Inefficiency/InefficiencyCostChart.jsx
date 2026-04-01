// import { Box } from "@mui/material";
// import { useMemo } from "react";
// import ReactApexChart from "react-apexcharts";

// const InefficiencyCostChart = ({ groupByRankFleetData }) => {
//   const { chartOptions, chartSeries } = useMemo(() => {
//     // Define the crew ranks explicitly
//     const ranks = ["CP", "FO", "CC", "SCC"];

//     // Get unique fleets from the data
//     const fleets = [
//       ...new Set(groupByRankFleetData.map((item) => item.FleetType)),
//     ];

//     // Prepare series data for each fleet
//     const chartSeries = fleets.map((fleet) => ({
//       name: fleet,
//       data: ranks.map((rank) => {
//         const match = groupByRankFleetData.find(
//           (item) => item.FleetType === fleet && item.CrewRank === rank
//         );
//         // Convert cost to lakhs (assuming TotalInefficiencyCost is in rupees)
//         return match
//           ? parseFloat(match.TotalInefficiencyCost || 0) / 100000
//           : 0;
//       }),
//     }));

//     // Chart configuration
//     const chartOptions = {
//       chart: {
//         type: "bar",
//         height: 500, // Increased from 350 to 500 for larger bars
//         stacked: true, // Stacked bars
//         toolbar: {
//           show: true,
//         },
//       },
//       plotOptions: {
//         bar: {
//           horizontal: true, // Horizontal bars
//           barHeight: "95%", // Kept at 90% for thick bars within groups
//         },
//       },
//       dataLabels: {
//         enabled: true, // Enable data labels
//         position: "top", // Position labels at the top of the bars
//         formatter: function (val) {
//           return val === 0 ? "" : val.toFixed(0) + "L"; // Hide label if value is 0
//         },
//         style: {
//           colors: ["#fff"], // White text for visibility
//           fontSize: "14px", // Readable font size
//         },
//       },
//       xaxis: {
//         categories: ranks, // Crew ranks as categories
//         // title: {
//         //   text: "Cost (in Lakhs)",
//         // },
//         labels: {
//           formatter: function (val) {
//             return val.toFixed(0) + "L"; // X-axis labels in lakhs
//           },
//         },
//       },
//     //   yaxis: {
//     //     title: {
//     //       text: "Crew Rank", // Y-axis label
//     //     },
//     //   },
//       grid: {
//         yaxis: {
//           lines: {
//             show: true, // Show grid lines
//             color: "#ddd", // Lighter color for visibility
//             width: 2, // Thicker lines to highlight groups
//           },
//         },
//       },
//       tooltip: {
//         y: {
//           formatter: (val) => `${val.toFixed(2)} L`, // Tooltip with 2 decimals
//         },
//       },
//       legend: {
//         position: "top", // Legend at the top
//         horizontalAlign: "center",
//       },
//       colors: ["#008FFB", "#00E396", "#FEB019", "#FF4560"], // Fleet colors
//     };

//     return { chartOptions, chartSeries };
//   }, [groupByRankFleetData]);

//   return (
//     <Box sx={{ width: "100%", height: "100%" }}>
//       <h3 style={{ textAlign: "center" }}>
//         Inefficiency Cost by Rank and Fleet
//       </h3>
//       <ReactApexChart
//         options={chartOptions}
//         series={chartSeries}
//         type="bar"
//         height="100%"
//       />
//     </Box>
//   );
// };

// export default InefficiencyCostChart;



import { Box } from "@mui/material";
import { useMemo } from "react";
import ReactApexChart from "react-apexcharts";

// Helper to generate a color palette (fallback if not enough colors are provided)
const defaultColorPalette = [
  "#E80A89",
  "#3F51B5",
  "#8D5B4C",
  "#1B998B",
  "#2E294E",
  "#9A5166",
  "#D4526E",
  "#FF6322",
  "#00E396",
  "#008FFB",
  "#FEB019",
  "#775DD0",
  "#FF4560",
  "#546E7A",
  "#F86624",
];

const InefficiencyCostChart = ({ groupByRankFleetData = [] }) => {
  // Memoize chart setup
  const { chartOptions, chartSeries } = useMemo(() => {
    // Extract unique ranks dynamically from groupByRankFleetData
    const ranks = Array.from(
      new Set(groupByRankFleetData.map((item) => item.CrewRank).filter(Boolean))
    ).sort();

    // Single series for rank-wise total cost
    const chartSeries = [
      {
        name: "Inefficiency Cost",
        data: ranks.map((rank) => {
          const totalCost = groupByRankFleetData
            .filter((item) => item.CrewRank === rank)
            .reduce(
              (sum, item) =>
                sum + parseFloat(item.TotalInefficiencyCost || 0) / 100000,
              0
            );
          return totalCost;
        }),
      },
    ];

    // Assign a color for each bar/rank
    const colors =
      ranks.length <= defaultColorPalette.length
        ? defaultColorPalette.slice(0, ranks.length)
        : Array.from(
            { length: ranks.length },
            (_, i) => `hsl(${(360 * i) / ranks.length}, 70%, 50%)`
          );

    // Chart configuration
    const chartOptions = {
      chart: {
        type: "bar",
        height: 500,
        stacked: false,
        toolbar: {
          show: false,
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: "80%",
          borderRadius: 4,
          distributed: true, // <-- This makes each bar get a different color
        },
      },
      dataLabels: {
        enabled: true,
        position: "top",
        formatter: function (val) {
          return val === 0 ? "" : val.toFixed(1) + "L";
        },
        style: {
          colors: ["#fff"],
          fontSize: "11px",
          fontWeight: "bold",
          fontFamily: "Montserrat",
        },
      },
      xaxis: {
        categories: ranks.length > 0 ? ranks : ["No Data"],
        title: {
          text: "Cost (in Lakhs)",
          style: {
            fontSize: "12px",
            fontWeight: "bold",
            fontFamily: "Montserrat",
          },
        },
        labels: {
          formatter: function (val) {
            return val.toFixed(1) + "L";
          },
          style: {
            fontSize: "12px",
            fontFamily: "Montserrat",
          },
        },
      },
      yaxis: {
        title: {
          style: {
            fontSize: "14px",
            fontWeight: "bold",
            fontFamily: "Montserrat",
          },
        },
        labels: {
          style: {
            fontSize: "12px",
            fontWeight: "bold",
            fontFamily: "Montserrat",
          },
        },
      },
      grid: {
        xaxis: {
          lines: {
            show: true,
          },
        },
        yaxis: {
          lines: {
            show: true,
            color: "#ddd",
            width: 2,
          },
        },
      },
      tooltip: {
        y: {
          formatter: (val) => `${val.toFixed(2)} L`,
        },
      },
      legend: {
        show: false,
      },
      colors, // <-- Assign the color array here
    };

    return { chartOptions, chartSeries };
  }, [groupByRankFleetData]);

  return (
    <Box sx={{ width: "100%", height: "100%", padding: 1 }}>
      <h2 style={{ textAlign: "center", fontWeight: "bold", color: "#FF6322" }}>
        Inefficiency Cost by Rank
      </h2>
      <hr />
      {groupByRankFleetData.length === 0 ? (
        <Box
          sx={{
            textAlign: "center",
            color: "#FF6322",
            fontFamily: "Montserrat",
            mt: 20,
            fontSize: "30px",
          }}
        >
          No data available
        </Box>
      ) : (
        <ReactApexChart
          options={chartOptions}
          series={chartSeries}
          type="bar"
          height="100%"
        />
      )}
    </Box>
  );
};

export default InefficiencyCostChart;
