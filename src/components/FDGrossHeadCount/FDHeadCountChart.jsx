import { useMemo, useState, useRef } from "react";
import { Box, Paper, Typography } from "@mui/material";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
} from "chart.js";
import { Chart } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";
import AirplaneLoader from "../Loader/AirplaneLoader";

// Register Chart.js components and datalabels plugin
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ChartDataLabels
);

// Define Air India Express colors for each category with better contrast
const CATEGORY_COLORS = {
  Management: "#4CAF50", // Green
  Trainers: "#FF8C00", // Dark Orange
  Trainees: "#DC143C", // Crimson
  "Line Pilots": "#1E90FF", // Dodger Blue
};

const FDHeadCountChart = ({ data, selectedYear, status }) => {
  const [hiddenDatasets, setHiddenDatasets] = useState([]);
  const chartRef = useRef();

  // Process data to show rolling 12 months from current month
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        datasets: [],
        maxCount: 0,
      };
    }

    // Get current date
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1; // 1-12

    // Calculate the start date (12 months ago from next month)
    // If current is Jan 2026, start from Feb 2025
    let startYear = currentYear;
    let startMonth = currentMonth + 1;

    if (startMonth > 12) {
      startMonth = 1;
      startYear = currentYear + 1;
    }

    // Go back 12 months from this start point
    startMonth -= 12;
    if (startMonth <= 0) {
      startMonth += 12;
      startYear -= 1;
    }

    // Generate array of 12 months starting from startMonth
    const monthsToShow = [];
    let tempYear = startYear;
    let tempMonth = startMonth;

    for (let i = 0; i < 12; i++) {
      monthsToShow.push(`${tempYear}-${String(tempMonth).padStart(2, '0')}`);
      tempMonth++;
      if (tempMonth > 12) {
        tempMonth = 1;
        tempYear++;
      }
    }

    // Group data by month_year and CrewStatus for the rolling 12 months
    const groupedData = {};
    const originalCounts = {}; // Store original counts for labels

    monthsToShow.forEach((month) => {
      groupedData[month] = {
        Management: 0,
        Trainers: 0,
        Trainees: 0,
        "Line Pilots": 0,
      };
      originalCounts[month] = {
        Management: 0,
        Trainers: 0,
        Trainees: 0,
        "Line Pilots": 0,
      };
    });

    data.forEach((item) => {
      const monthYear = item.month_year; // e.g., "2025-01"

      if (groupedData[monthYear]) {
        // Map CrewStatus to our categories
        if (item.CrewStatus === "Management") {
          groupedData[monthYear].Management += 1;
          originalCounts[monthYear].Management += 1;
        } else if (
          ["DE", "LTC", "TRI"].includes(item.InstructorType) ||
          item.CrewStatus === "Trainer"
        ) {
          groupedData[monthYear].Trainers += 1;
          originalCounts[monthYear].Trainers += 1;
        } else if (["FUT", "CUT", "Expat UT"].includes(item.CrewStatus)) {
          groupedData[monthYear].Trainees += 1;
          originalCounts[monthYear].Trainees += 1;
        } else if (["Line Crew", "Expat Line Crew"].includes(item.CrewStatus)) {
          groupedData[monthYear]["Line Pilots"] += 1;
          originalCounts[monthYear]["Line Pilots"] += 1;
        }
      }
    });

    // Calculate visible counts based on hidden datasets
    const visibleCounts = {};
    monthsToShow.forEach((month) => {
      visibleCounts[month] = {
        Management: hiddenDatasets.includes(0)
          ? 0
          : originalCounts[month].Management,
        Trainers: hiddenDatasets.includes(1)
          ? 0
          : originalCounts[month].Trainers,
        Trainees: hiddenDatasets.includes(2)
          ? 0
          : originalCounts[month].Trainees,
        "Line Pilots": hiddenDatasets.includes(3)
          ? 0
          : originalCounts[month]["Line Pilots"],
      };
    });

    // Calculate the maximum total count for any month to set Y-axis scale - based on visible
    const totalHeadcounts = monthsToShow.map((month) =>
      Object.values(visibleCounts[month]).reduce((sum, count) => sum + count, 0)
    );

    const maxCount = Math.max(
      ...totalHeadcounts,
      10 // Minimum max to ensure small datasets are visible
    );

    // Prepare datasets for each category - USE ORIGINAL COUNTS for data
    const datasets = [
      {
        type: "bar",
        label: "Management",
        data: monthsToShow.map((month) => originalCounts[month].Management),
        backgroundColor: CATEGORY_COLORS.Management,
        borderWidth: 1,
        stack: "stack1",
        barThickness: 100,
        order: 2,
        hidden: hiddenDatasets.includes(0),
        datalabels: {
          display: function (context) {
            const isHidden =
              context.chart.data.datasets[context.datasetIndex].hidden;
            return !isHidden && context.dataset.data[context.dataIndex] > 0;
          },
          color: "#fff",
          font: {
            family: "Montserrat",
            weight: "bold",
            size: 10,
          },
          anchor: "center",
          align: "center",
          formatter: (value) => (value > 0 ? value : ""),
          backgroundColor: function (context) {
            const value = context.dataset.data[context.dataIndex];
            return value > 0 ? "rgba(0, 0, 0, 0.6)" : "transparent";
          },
          borderRadius: 4,
          padding: 1,
        },
      },
      {
        type: "bar",
        label: "Trainers",
        data: monthsToShow.map((month) => originalCounts[month].Trainers),
        backgroundColor: CATEGORY_COLORS.Trainers,
        borderWidth: 1,
        stack: "stack1",
        barThickness: 100,
        order: 2,
        hidden: hiddenDatasets.includes(1),
        datalabels: {
          display: function (context) {
            const isHidden =
              context.chart.data.datasets[context.datasetIndex].hidden;
            return !isHidden && context.dataset.data[context.dataIndex] > 0;
          },
          color: "#fff",
          font: {
            family: "Montserrat",
            weight: "bold",
            size: 10,
          },
          anchor: "center",
          align: "center",
          formatter: (value) => (value > 0 ? value : ""),
          backgroundColor: function (context) {
            const value = context.dataset.data[context.dataIndex];
            return value > 0 ? "rgba(0, 0, 0, 0.6)" : "transparent";
          },
          borderRadius: 4,
          padding: 1,
        },
      },
      {
        type: "bar",
        label: "Trainees",
        data: monthsToShow.map((month) => originalCounts[month].Trainees),
        backgroundColor: CATEGORY_COLORS.Trainees,
        borderWidth: 1,
        stack: "stack1",
        barThickness: 100,
        order: 2,
        hidden: hiddenDatasets.includes(2),
        datalabels: {
          display: function (context) {
            const isHidden =
              context.chart.data.datasets[context.datasetIndex].hidden;
            return !isHidden && context.dataset.data[context.dataIndex] > 0;
          },
          color: "#fff",
          font: {
            family: "Montserrat",
            weight: "bold",
            size: 10,
          },
          anchor: "center",
          align: "center",
          formatter: (value) => (value > 0 ? value : ""),
          backgroundColor: function (context) {
            const value = context.dataset.data[context.dataIndex];
            return value > 0 ? "rgba(0, 0, 0, 0.6)" : "transparent";
          },
          borderRadius: 4,
          padding: 1,
        },
      },
      {
        type: "bar",
        label: "Line Pilots",
        data: monthsToShow.map((month) => originalCounts[month]["Line Pilots"]),
        backgroundColor: CATEGORY_COLORS["Line Pilots"],
        borderWidth: 1,
        stack: "stack1",
        barThickness: 100,
        order: 2,
        hidden: hiddenDatasets.includes(3),
        datalabels: {
          display: function (context) {
            const isHidden =
              context.chart.data.datasets[context.datasetIndex].hidden;
            return !isHidden && context.dataset.data[context.dataIndex] > 0;
          },
          color: "#fff",
          font: {
            family: "Montserrat",
            weight: "bold",
            size: 10,
          },
          anchor: "center",
          align: "center",
          formatter: (value) => (value > 0 ? value : ""),
          backgroundColor: function (context) {
            const value = context.dataset.data[context.dataIndex];
            return value > 0 ? "rgba(0, 0, 0, 0.6)" : "transparent";
          },
          borderRadius: 4,
          padding: 2,
        },
      },
      {
        type: "line",
        label: "Total Headcount Line",
        data: totalHeadcounts,
        borderColor: "#fd0404ff",
        backgroundColor: "#fa0303ff",
        borderWidth: 3,
        pointRadius: 5,
        pointBackgroundColor: "#fd0404ff",
        pointBorderColor: "#000000",
        pointBorderWidth: 2,
        tension: 0.1,
        fill: false,
        order: 1,
        yAxisID: "y",
        datalabels: {
          display: true,
          color: "#000",
          font: {
            family: "Montserrat",
            weight: "bold",
            size: 12,
          },
          anchor: "end",
          align: "top",
          offset: 15,
          formatter: (value) => (value > 0 ? value : ""),
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          borderRadius: 4,
          padding: 1,
        },
      },
    ];

    // Format month labels (e.g., "2025-01" -> "Jan 2025")
    const formattedLabels = monthsToShow.map((month) => {
      const [year, monthNum] = month.split("-");
      const date = new Date(year, parseInt(monthNum) - 1);
      return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    });

    return {
      labels: formattedLabels,
      datasets,
      maxCount,
      originalCounts,
    };
  }, [data, hiddenDatasets]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          labels: {
            filter: (legendItem) => legendItem.text !== "Total Headcount Line",
            font: {
              family: "Montserrat",
              size: 12,
            },
            padding: 15,
          },
          onClick: (e, element) => {
            const index = element.datasetIndex;
            setHiddenDatasets((prev) => {
              if (prev.includes(index)) {
                return prev.filter((i) => i !== index);
              } else {
                return [...prev, index];
              }
            });
            return false;
          },
        },
        title: {
          display: true,
          text: `Month wise Count - FD Crew`,
          font: {
            family: "Montserrat",
            size: 18,
            weight: "bold",
          },
          padding: {
            top: 10,
            bottom: 20,
          },
        },
        tooltip: {
          mode: "index",
          intersect: false,
          titleFont: {
            family: "Montserrat",
          },
          bodyFont: {
            family: "Montserrat",
          },
          footerFont: {
            family: "Montserrat",
            weight: "bold",
          },
          callbacks: {
            footer: (tooltipItems) => {
              let sum = 0;
              tooltipItems.forEach((tooltipItem) => {
                if (tooltipItem.datasetIndex < 4) {
                  const isHidden =
                    tooltipItem.chart.data.datasets[tooltipItem.datasetIndex]
                      .hidden;
                  if (!isHidden) {
                    sum += tooltipItem.parsed.y;
                  }
                }
              });
              return `Total: ${sum}`;
            },
          },
        },
        datalabels: {
          display: false,
        },
      },
      scales: {
        x: {
          stacked: true,
          title: {
            display: false,
            text: "Month",
            font: {
              family: "Montserrat",
              size: 14,
              weight: "bold",
            },
          },
          ticks: {
            font: {
              family: "Montserrat",
              size: 12,
            },
          },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          max: Math.ceil(chartData.maxCount * 1.2),
          ticks: {
            stepSize: Math.ceil(chartData.maxCount / 10),
            font: {
              family: "Montserrat",
              size: 12,
            },
          },
          title: {
            display: false,
            text: "Crew Head Count",
            font: {
              family: "Montserrat",
              size: 14,
              weight: "bold",
            },
          },
        },
      },
    }),
    [chartData.maxCount]
  );

  // Loading state
  if (status === "loading") {
    return (
      <Paper
        sx={{
          p: 2,
          mt: 2,
          height: 400,
          borderRadius: 2,
          boxShadow: (theme) => theme.shadows[2],
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <AirplaneLoader message="Loading Month wise Count - FD Crew..." />
        </Box>
      </Paper>
    );
  }

  // No data state
  if (!data || data.length === 0 || chartData.labels.length === 0) {
    return (
      <Paper
        sx={{
          p: 2,
          mt: 2,
          height: 400,
          borderRadius: 2,
          boxShadow: (theme) => theme.shadows[2],
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Typography
          variant="h6"
          color="textSecondary"
          sx={{ fontFamily: "Montserrat" }}
        >
          No data available for the rolling 12-month period
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      sx={{
        p: 2,
        mt: 2,
        height: 400,
        borderRadius: 2,
        boxShadow: (theme) => theme.shadows[2],
      }}
    >
      <Chart
        ref={chartRef}
        type="bar"
        data={{ labels: chartData.labels, datasets: chartData.datasets }}
        options={options}
      />
    </Paper>
  );
};

export default FDHeadCountChart;