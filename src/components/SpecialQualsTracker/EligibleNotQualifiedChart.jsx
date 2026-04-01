// EligibleNotQualifiedChart.js
import { useMemo } from "react";
import ReactApexChart from "react-apexcharts";
import ChartSkeleton from "./ChartSkeleton";
import { Box } from "@mui/material";
import AnimatedNoData from "./AnimatedNoData";

const colors = {
  warning: "#ff9800",
  primary: "#3f51b5",
  secondary: "#f50057",
  text: "#37474f",
  white: "#ffffff",
};

const EligibleNotQualifiedChart = ({ data, onClick, isLoading }) => {
  const hasData =
    data.datasets &&
    data.datasets[0] &&
    data.datasets[0].data &&
    data.datasets[0].data.some((value) => value > 0);

  // Get the maximum count value for the y-axis
  const maxCount = useMemo(() => {
    const counts = data.datasets[0].data || [];
    return Math.max(...counts, 10); // Default to 10 if all zero
  }, [data]);

  const chartOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        height: 320,
        fontFamily: "Montserrat",
        events: {
          dataPointSelection: (event, chartContext, config) => {
            if (!hasData) return;
            const category = data.labels[config.dataPointIndex];
            onClick({ category });
          },
        },
        toolbar: { show: false },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "60%",
          borderRadius: 4,
          distributed: true,
          dataLabels: {
            position: "center",
          },
        },
      },
      dataLabels: {
        enabled: hasData,
        formatter: (value) => {
          if (!hasData) return "";
          return value > 0 ? `${value}` : ""; // Show count instead of percentage
        },
        style: {
          colors: [colors.white],
          fontWeight: "bold",
          fontSize: "14px",
        },
        offsetY: 0,
      },
      colors: data.datasets[0].backgroundColor,
      stroke: {
        show: true,
        width: data.datasets[0].borderWidth,
        colors: data.datasets[0].borderColor,
      },
      xaxis: {
        categories: data.labels,
        labels: {
          show: false,
          style: {
            colors: colors.text,
            fontSize: "12px",
            fontFamily: "Montserrat",
          },
        },
      },
      yaxis: {
        show: false, // Hide the Y-axis
        min: 0,
        max: maxCount,
        labels: {
          formatter: (value) => `${Math.round(value)}`, // Round the value to remove decimals
          style: {
            colors: "#000",
            fontSize: "12px",
            fontWeight: "bold",
            fontFamily: "Montserrat",
          },
        },
      },
      grid: {
        borderColor: "rgba(0, 0, 0, 0.1)",
      },
      legend: {
        show: false,
      },
      title: {
        text: "Eligible But Not Qualified Crew",
        align: "center",
        style: {
          fontSize: "16px",
          fontWeight: "bold",
          fontFamily: "Montserrat",
          color: colors.text,
        },
      },
      tooltip: {
        enabled: hasData,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        style: {
          fontSize: "13px",
          fontFamily: "Montserrat",
        },
        y: {
          formatter: (value, { dataPointIndex }) => {
            const count = data.datasets[0].data[dataPointIndex];
            return [`Eligible: ${count}`]; // Only show count, remove percentage
          },
        },
      },
    }),
    [data, onClick, hasData, maxCount]
  );

  // Create chart series with counts for y-axis
  const chartSeries = useMemo(
    () => [
      {
        name: "Count",
        data: data.datasets[0].data || [0, 0], // Use counts instead of percentages
      },
    ],
    [data]
  );

  // Custom legend items
  const legendItems = useMemo(() => {
    return data.labels.map((label, i) => {
      const value = data.datasets[0].data[i];
      const color = data.datasets[0].backgroundColor[i];

      return (
        <Box
          key={i}
          sx={{
            display: "flex",
            alignItems: "center",
            mr: 3,
            mb: 1,
          }}
        >
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: 1,
              backgroundColor: color,
              mr: 1,
            }}
          />
          <Box
            sx={{
              fontSize: "12px",
              fontWeight: "bold",
              fontFamily: "Montserrat",
              color: colors.text,
            }}
          >
            {label}: {value} {/* Remove percentage from legend */}
          </Box>
        </Box>
      );
    });
  }, [data]);

  if (isLoading) return <ChartSkeleton />;

  return (
    <Box
      sx={{
        height: 320,
        cursor: hasData ? "pointer" : "default",
        fontFamily: "Montserrat",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: 2,
        p: 2,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      {hasData ? (
        <>
          <ReactApexChart
            options={chartOptions}
            series={chartSeries}
            type="bar"
            height="100%"
          />
          {/* Custom Legend */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              mt: 2,
              pt: 1,
            }}
          >
            {legendItems}
          </Box>
        </>
      ) : (
        <AnimatedNoData message="Eligibility Data Fetching..." />
      )}
    </Box>
  );
};

export default EligibleNotQualifiedChart;
