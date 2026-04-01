// OvertimeCostChart.jsx
import { Box } from "@mui/material";
import { useMemo } from "react";
import ReactApexChart from "react-apexcharts";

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

const OvertimeCostChart = ({ groupByRankFleetData = [] }) => {
  const { chartOptions, chartSeries } = useMemo(() => {
    const ranks = Array.from(
      new Set(groupByRankFleetData.map((item) => item.CrewRank).filter(Boolean))
    ).sort();

    const chartSeries = [
      {
        name: "Overtime Cost",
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

    const colors =
      ranks.length <= defaultColorPalette.length
        ? defaultColorPalette.slice(0, ranks.length)
        : Array.from(
            { length: ranks.length },
            (_, i) => `hsl(${(360 * i) / ranks.length}, 70%, 50%)`
          );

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
          distributed: true,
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
          fontSize: "12px",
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
      colors,
    };

    return { chartOptions, chartSeries };
  }, [groupByRankFleetData]);

  return (
    <Box sx={{ width: "100%", height: "100%", padding: 1 }}>
      <h2 style={{ textAlign: "center", fontWeight: "bold", color: "#FF6322" }}>
        Overtime Cost by Rank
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

export default OvertimeCostChart;
