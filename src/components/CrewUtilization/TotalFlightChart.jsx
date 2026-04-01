import ReactApexChart from "react-apexcharts";
import ChartWrapper from "./ChartWrapper";
import { Box } from "@mui/material";
import AirplaneLoader from "../Loader/AirplaneLoader";

const TotalFlightChart = ({ countOfFlightsData, loading }) => {
  // Extract data and categories from countOfFlightsData
  const data = countOfFlightsData
    ? countOfFlightsData.map((item) => item.TotalAircrafts)
    : [];
  const categories = countOfFlightsData
    ? countOfFlightsData.map((item) => item.AircraftType)
    : [];

  const getChartOptions = () => ({
    chart: {
      type: "bar",
      toolbar: { show: false },
      parentHeightOffset: 0,
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "80%",
        distributed: true,
        dataLabels: {
          position: "center",
        },
      },
    },
    colors: ["#00c1d4", "#FA6209", "#005FAA", "#8e24aa", "#1d8348"],
    dataLabels: {
      enabled: true,
      style: {
        fontFamily: "Montserrat",
        fontWeight: "bold",
        colors: ["#fff"],
      },
    },
    xaxis: {
      categories: categories,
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
    grid: {
      padding: {
        left: 10,
        right: 10,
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

  return (
    <ChartWrapper
      title="Total Flight"
      subtitle={`Number of flights: ${data.reduce((a, b) => a + b, 0)}`}
      show = {false}
    >
      {loading ? (
        <AirplaneLoader message="" />
      ) : (
        <Box sx={{ width: "100%", height: "100%" }}>
          <ReactApexChart
            options={getChartOptions()}
            series={[{ data }]}
            type="bar"
            height="100%"
            width="100%"
          />
        </Box>
      )}
    </ChartWrapper>
  );
};

export default TotalFlightChart;
