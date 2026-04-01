import { Box } from "@mui/material";
import { useMemo } from "react";
import Chart from "react-apexcharts";

const ControllableUncontrollableChart = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        months: [],
        controllableValues: [],
        uncontrollableValues: [],
        hasData: false,
      };
    }

    // Group data by MonthYear and StatType
    const groupedByMonth = {};
    data.forEach((item) => {
      const month = item.MonthYear;
      if (!groupedByMonth[month]) {
        groupedByMonth[month] = {
          Controllable: 0,
          Uncontrollable: 0,
        };
      }
      groupedByMonth[month][item.StatType] += parseFloat(item.Percentage) || 0;
    });

    // Get sorted months
    const months = Object.keys(groupedByMonth).sort();

    // Extract values for each month
    const controllableValues = months.map(
      (month) => groupedByMonth[month].Controllable
    );
    const uncontrollableValues = months.map(
      (month) => groupedByMonth[month].Uncontrollable
    );

    return {
      months,
      controllableValues,
      uncontrollableValues,
      hasData: true,
    };
  }, [data]);

  const { months, controllableValues, uncontrollableValues, hasData } =
    chartData;

  const chartOptions = {
    chart: {
      type: "bar",
      height: 350,
      stacked: true,
      stackType: "normal",
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "50%",
        borderRadius: 8,
      },
    },
    xaxis: {
      categories: ["Target", ...months],
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
    },
    yaxis: {
      min: 0,
      max: 4, // Fixed y-axis range from 0% to 4%
      tickAmount: 4, // Adjusted to have ticks at 0, 1, 2, 3, 4
      labels: {
        formatter: (value) => `${value}%`,
      },
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      offsetY: 0,
      markers: {
        width: 12,
        height: 12,
        radius: 0,
      },
      itemMargin: {
        horizontal: 10,
        vertical: 5,
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (value) => `${value.toFixed(2)}%`,
      style: {
        colors: ["#fff"],
        fontSize: "12px",
      },
      dropShadow: {
        enabled: true,
        top: 1,
        left: 1,
        blur: 1,
        opacity: 0.45,
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value.toFixed(2)}%`,
      },
    },
    colors: ["#e1452aff", "#00C1D4"],
    grid: {
      borderColor: "#e7e7e7",
      row: {
        colors: ["#f3f3f3", "transparent"],
        opacity: 0.5,
      },
    },
    title: {
      text: "Controllable vs Uncontrollable NOAV",
      align: "left",
      margin: 10,
      offsetX: 0,
      offsetY: 0,
      floating: false,
      style: {
        fontSize: "18px",
        fontWeight: "bold",
        fontFamily: "montserrat",
        color: "#333",
      },
    },
  };

  const chartSeries = [
    {
      name: "Controllable",
      data: [2, ...controllableValues],
    },
    {
      name: "Uncontrollable",
      data: [2, ...uncontrollableValues],
    },
  ];

  if (!hasData) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: 350,
          color: "#6B7280",
        }}
      >
        No data available
      </div>
    );
  }

  return (
    <Box
      sx={{
        boxShadow: 8,
        // height: "50vh",
        height: "auto",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        padding: 1,
        borderRadius: "20px",
      }}
    >
      <Box style={{ width: "100%", height: 450 }}>
        <Chart
          options={chartOptions}
          series={chartSeries}
          type="bar"
          height="100%"
        />
      </Box>
    </Box>
  );
};

export default ControllableUncontrollableChart;
