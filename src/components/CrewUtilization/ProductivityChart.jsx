import ReactApexChart from "react-apexcharts";
import ChartWrapper from "./ChartWrapper";
import { Box } from "@mui/material";

const ProductivityChart = ({ avgStatsData }) => {
  // Define the desired order of categories
  const categoryOrder = [
    "CP 32F",
    "CP 737",
    "FO 32F",
    "FO 737",
    "CC (All Fleet)",
    "SCC (All Fleet)",
  ];

  // Process API data to generate chart data
  const processChartData = (data) => {
    const plannedData = [];
    const actualData = [];
    const categories = [];

    if (data) {
      // Sort data based on the predefined category order
      const sortedData = [...data].sort((a, b) => {
        const aCategory = `${a.Rank} ${a.FleetType || "All Fleet"}`.replace(
          "All Fleet",
          "(All Fleet)"
        );
        const bCategory = `${b.Rank} ${b.FleetType || "All Fleet"}`.replace(
          "All Fleet",
          "(All Fleet)"
        );
        return categoryOrder.indexOf(aCategory) - categoryOrder.indexOf(bCategory);
      });

      sortedData.forEach((item) => {
        plannedData.push(item.Pub_Block_Hrs);
        actualData.push(item.Act_WholeMonth);
        categories.push(
          `${item.Rank} ${item.FleetType || "All Fleet"}`.replace(
            "All Fleet",
            "(All Fleet)"
          )
        );
      });
    }

    return {
      chartData: [
        {
          name: "Planned",
          data: plannedData,
          color: "#00c1d4", // Light blue for planned
        },
        {
          name: "Actual",
          data: actualData,
          color: "#FA6209", // Dark blue for actual
        },
      ],
      categories,
    };
  };

  const { chartData, categories } = processChartData(avgStatsData);

  const getChartOptions = () => ({
    chart: {
      type: "bar",
      toolbar: { show: false },
      stacked: false,
      height: 320,
      background: "#FFFFFF",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "70%",
        borderRadius: 0,
        dataLabels: {
          position: "top",
        },
      },
    },
    dataLabels: {
      enabled: true,
      formatter: function (val) {
        return val;
      },
      offsetY: -20,
      style: {
        fontSize: "11px",
        fontFamily: "Montserrat",
        colors: ["#666666"],
      },
    },
    stroke: {
      show: true,
      width: 1,
      colors: ["transparent"],
    },
    xaxis: {
      categories,
      labels: {
        style: {
          fontSize: "11px",
          fontWeight: "bold",
          fontFamily: "Montserrat",
          colors: "#666666",
        },
        offsetY: -5,
      },
      axisBorder: {
        show: true,
        color: "#E5E5E5",
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      max: 100,
      min: 0,
      tickAmount: 4,
      labels: {
        formatter: function (val) {
          return val;
        },
        style: {
          fontSize: "11px",
          fontFamily: "Montserrat",
          colors: "#666666",
        },
      },
      lines: {
        show: true,
        style: {
          colors: ["#E5E5E5"],
        },
      },
    },
    grid: {
      show: true,
      borderColor: "#E5E5E5",
      strokeDashArray: 0,
      position: "back",
      xaxis: {
        lines: {
          show: true,
        },
      },
      yaxis: {
        lines: {
          show: false,
        },
      },
      padding: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      fontSize: "12px",
      fontFamily: "Montserrat",
      markers: {
        width: 12,
        height: 12,
        radius: 2,
      },
      itemMargin: {
        horizontal: 10,
      },
    },
  });

  return (
    <ChartWrapper title="Actual Vs Planned Productivity" subtitle="Line Crew" show={false}>
      <Box
        sx={{
          height: "320px",
          width: "100%",
          backgroundColor: "#FFFFFF",
          borderRadius: "8px",
          p: 2,
        }}
      >
        <ReactApexChart
          options={getChartOptions()}
          series={chartData}
          type="bar"
          height="100%"
        />
      </Box>
    </ChartWrapper>
  );
};

export default ProductivityChart;