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

const CatLvtoQualifiedChart = ({ data, onClick, isLoading }) => {
  const hasData = data.datasets && data.datasets.some(dataset => 
    dataset.data && dataset.data.some(value => value > 0)
  );

  const chartOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        height: 320,
        fontFamily: "Montserrat",
        events: {
          dataPointSelection: (event, chartContext, config) => {
            if (!hasData) return;
            const qualification = data.labels[config.dataPointIndex];
            const rank = data.datasets[config.seriesIndex].label;
            onClick({ qualification, rank });
          },
        },
        toolbar: { show: false },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "60%",
          borderRadius: 4,
          dataLabels: {
            position: "center",
          },
        },
      },
      dataLabels: {
        enabled: hasData,
        formatter: (value, { seriesIndex, dataPointIndex, w }) => {
          if (!hasData) return "";
          const percentage = w.config.series[seriesIndex].data[dataPointIndex];
          return percentage > 0 ? `${percentage}%` : "";
        },
        style: {
          colors: [colors.white],
          fontWeight: "bold",
          fontSize: "14px",
        },
        offsetY: 0,
      },
      colors: data.datasets.map(dataset => dataset.backgroundColor),
      stroke: {
        show: true,
        width: 2,
        colors: [colors.white],
      },
      xaxis: {
        categories: data.labels,
        labels: {
          style: {
            colors: colors.text,
            fontSize: "12px",
            fontWeight: "bold",
            fontFamily: "Montserrat",
          },
        },
      },
      yaxis: {
        min: 0,
        max: 100,
        labels: {
          formatter: (value) => `${value}%`,
          style: {
            colors: colors.text,
            fontSize: "12px",
            fontWeight: "bold",
            fontFamily: "Montserrat",
          },
        },
      },
      grid: {
        borderColor: "rgba(0, 0, 0, 0.05)",
      },
      legend: {
        position: "top",
        labels: {
          colors: colors.text,
          useSeriesColors: false,
          fontWeight: "bold",
          fontFamily: "Montserrat",
        },
      },
      title: {
        text: "CAT and LVTO Qualified",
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
          formatter: (value, { seriesIndex, dataPointIndex, w }) => {
            const rank = w.config.series[seriesIndex].name;
            const count = w.config.series[seriesIndex].counts[dataPointIndex];
            const totalCount = w.config.series[seriesIndex].totalCounts[dataPointIndex];
            const percentage = w.config.series[seriesIndex].data[dataPointIndex];
            
            return [
              `${rank}: ${count} qualified out of ${totalCount}`,
              `Percentage: ${percentage}%`,
            ];
          },
        },
      },
    }),
    [data, onClick, hasData]
  );

  // Transform data for ApexCharts
  const chartSeries = useMemo(() => {
    return data.datasets.map(dataset => ({
      name: dataset.label,
      data: dataset.data,
      counts: dataset.counts,
      totalCounts: dataset.totalCounts,
    }));
  }, [data]);

  if (isLoading) return <ChartSkeleton />;

  return (
    <Box
      sx={{
        height: 320,
        cursor: hasData ? "pointer" : "default",
        fontFamily: "Montserrat",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        p: 1,
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      {hasData ? (
        <ReactApexChart
          options={chartOptions}
          series={chartSeries}
          type="bar"
          height="100%"
        />
      ) : (
        <AnimatedNoData message="CAT/LVTO Qualification Data Fetching..." />
      )}
    </Box>
  );
};

export default CatLvtoQualifiedChart;