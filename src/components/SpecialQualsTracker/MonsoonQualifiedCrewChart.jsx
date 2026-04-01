import { useMemo } from "react";
import ReactApexChart from "react-apexcharts";
import ChartSkeleton from "./ChartSkeleton";
import { Box } from "@mui/material";
import AnimatedNoData from "./AnimatedNoData";

const colors = {
  primary: "#3f51b5",
  secondary: "#f50057",
  text: "#37474f",
  white: "#ffffff",
};

const MonsoonQualifiedCrewChart = ({ data, onClick, isLoading }) => {
  const hasData =
    data.datasets &&
    data.datasets[0] &&
    data.datasets[0].data &&
    data.datasets[0].data.some((value) => value > 0);

  const options = useMemo(
    () => ({
      chart: {
        type: "donut",
        events: {
          dataPointSelection: (event, chartContext, config) => {
            if (!hasData) return;
            const index = config.dataPointIndex;
            const rank = data.labels[index];
            onClick({ rank });
          },
        },
        fontFamily: "Montserrat",
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200,
            },
            legend: {
              position: "bottom",
            },
          },
        },
      ],
      colors: [colors.primary, colors.secondary],
      labels: data.labels,
      legend: {
        position: "bottom",
        labels: {
          colors: colors.text,
          useSeriesColors: false,
          fontFamily: "Montserrat",
          fontWeight: "bold",
        },
      },
      title: {
        text: "Monsoon Qualified Crew",
        align: "center",
        style: {
          color: colors.text,
          fontSize: "16px",
          fontWeight: "bold",
          fontFamily: "Montserrat",
        },
      },
      plotOptions: {
        pie: {
          donut: {
            size: "65%",
            labels: {
              show: false,
              total: {
                show: true,
                label: "Total",
                color: colors.text,
                fontFamily: "Montserrat",
                fontWeight: "bold",
              },
              value: {
                show: true,
                fontSize: "22px",
                fontFamily: "Montserrat",
                fontWeight: "bold",
                color: colors.text,
                offsetY: -10,
                formatter: function (val) {
                  return val;
                },
              },
            },
          },
        },
      },
      dataLabels: {
        enabled: hasData,
        formatter: function (val, opts) {
          if (!hasData) return "";
          // Use the percentages from the data instead of calculating
          const percentage = data.datasets[0].percentages[opts.seriesIndex];
          return (
            opts.w.globals.series[opts.seriesIndex] + " (" + percentage + "%)"
          );
        },
        style: {
          fontSize: "14px",
          fontFamily: "Montserrat",
          fontWeight: "bold",
          colors: [colors.white],
        },
        dropShadow: {
          enabled: true,
          top: 1,
          left: 1,
          blur: 3,
          color: "rgba(0, 0, 0, 0.7)",
          opacity: 0.7,
        },
      },
      tooltip: {
        // enabled: hasData,
        enabled: false,
        y: {
          formatter: function (value, { w }) {
            const total = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
            const percentage = Math.round((value / total) * 100);
            return `${value} (${percentage}%)`;
          },
        },
        style: {
          fontFamily: "Montserrat",
        },
      },
      states: {
        hover: {
          filter: {
            // type: "darken",
            // value: 0.8,
            type: "none",
            value: 0,
          },
        },
      },
    }),
    [data, onClick, hasData]
  );

  const series = data.datasets[0].data;

  if (isLoading) return <ChartSkeleton />;

  return (
    <Box
      sx={{
        height: 320,
        cursor: hasData ? "pointer" : "default",
        fontFamily: "Montserrat",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      {hasData ? (
        <ReactApexChart
          options={options}
          series={series}
          type="donut"
          height="100%"
        />
      ) : (
        <AnimatedNoData message="Monsoon Qualification Data Fetching..." />
      )}
    </Box>
  );
};

export default MonsoonQualifiedCrewChart;