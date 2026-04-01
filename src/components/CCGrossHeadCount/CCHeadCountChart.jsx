// src/components/CCGrossHeadCount/CCHeadCountChart.jsx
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
  Management: "#4CAF50", // Dark Orange - more visible
  Trainers: "#FF8C00", // Dodger Blue - brighter
  Trainees: "#DC143C", // Crimson - more distinct
  "Line CC": "#1E90FF", // Lime Green - brighter
};

const getRolling12Months = () => {
  const now = new Date();
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    months.push(`${year}-${month}`);
  }
  return months;
};

const CCHeadCountChart = ({ data, status, }) => {
  // Add state for tracking hidden datasets
  const [hiddenDatasets, setHiddenDatasets] = useState([]);
  const chartRef = useRef();

  // FIXED: Get available months dynamically from API data for the selected year
  // const availableMonths = useMemo(() => {
  //   if (!data || !selectedYear) return [];

  //   // Get months from the availableMonthsByYear prop first (more efficient)
  //   if (availableMonthsByYear && availableMonthsByYear[selectedYear]) {
  //     return availableMonthsByYear[selectedYear];
  //   }

  //   // Fallback: extract from data directly
  //   const months = [
  //     ...new Set(
  //       data
  //         .filter((item) => {
  //           if (!item.month_year) return false;
  //           const itemYear = item.month_year.split("-")[0];
  //           return itemYear === selectedYear;
  //         })
  //         .map((item) => item.month_year)
  //     ),
  //   ].sort((a, b) => {
  //     const [aYear, aMonth] = a.split("-").map(Number);
  //     const [bYear, bMonth] = b.split("-").map(Number);
  //     return aYear - bYear || aMonth - bMonth;
  //   });

  //   return months;
  // }, [data, selectedYear, availableMonthsByYear]);

  const availableMonths = useMemo(() => {
    return getRolling12Months();
  }, []);

  // FIXED: Process data to show only available months from API data
  const chartData = useMemo(() => {
    if (!data || availableMonths.length === 0) {
      return {
        labels: [],
        datasets: [],
        maxCount: 0,
        totalHeadcounts: [],
      };
    }

    // Group data by month_year and CrewStatus
    const groupedData = {};
    const originalCounts = {}; // Store original counts for labels

    // Initialize available months with 0 counts
    availableMonths.forEach((month) => {
      groupedData[month] = {
        Management: 0,
        Trainers: 0,
        Trainees: 0,
        "Line CC": 0,
      };
      originalCounts[month] = {
        Management: 0,
        Trainers: 0,
        Trainees: 0,
        "Line CC": 0,
      };
    });

    // Count occurrences for each category from actual data
    // data.forEach((item) => {
    //   const monthYear = item.month_year;

    //   // Only process items for the selected year that exist in our grouped data
    //   if (monthYear && groupedData[monthYear]) {
    //     const itemYear = monthYear.split("-")[0];
    //     if (itemYear === selectedYear) {
    //       // Map CrewStatus to our categories for CC (Cabin Crew)
    //       if (item.CrewStatus === "Management") {
    //         groupedData[monthYear].Management += 1;
    //         originalCounts[monthYear].Management += 1;
    //       } else if (item.CrewStatus === "Line Checker") {
    //         groupedData[monthYear].Trainers += 1;
    //         originalCounts[monthYear].Trainers += 1;
    //       } else if (item.CrewStatus === "UT") {
    //         groupedData[monthYear].Trainees += 1;
    //         originalCounts[monthYear].Trainees += 1;
    //       } else if (item.CrewStatus === "Line Crew") {
    //         groupedData[monthYear]["Line CC"] += 1;
    //         originalCounts[monthYear]["Line CC"] += 1;
    //       }
    //       // Handle any other status that might not be categorized
    //       else {
    //         // Default uncategorized items to "Line CC" or handle as needed
    //         groupedData[monthYear]["Line CC"] += 1;
    //         originalCounts[monthYear]["Line CC"] += 1;
    //       }
    //     }
    //   }
    // });

    data?.forEach((item) => {
      const monthYear = item.month_year;
      if (monthYear && groupedData[monthYear]) {
        if (item.CrewStatus === "Management") {
          originalCounts[monthYear].Management += 1;
        } else if (item.CrewStatus === "Line Checker") {
          originalCounts[monthYear].Trainers += 1;
        } else if (item.CrewStatus === "UT") {
          originalCounts[monthYear].Trainees += 1;
        } else {
          originalCounts[monthYear]["Line CC"] += 1;
        }
      }
    });

    // Calculate visible counts based on hidden datasets
    const visibleCounts = {};
    availableMonths.forEach((month) => {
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
        "Line CC": hiddenDatasets.includes(3)
          ? 0
          : originalCounts[month]["Line CC"],
      };
    });

    // Calculate total headcount per month for the line chart - use visible counts
    const totalHeadcounts = availableMonths.map((month) =>
      Object.values(visibleCounts[month]).reduce((sum, count) => sum + count, 0)
    );

    // Calculate the maximum total count for any month to set Y-axis scale
    const maxCount = Math.max(
      ...totalHeadcounts,
      10 // Minimum max to ensure small datasets are visible
    );

    // Prepare datasets for each category - USE ORIGINAL COUNTS for data
    // We'll handle visibility through the hidden property
    const datasets = [
      {
        type: "bar",
        label: "Management",
        data: availableMonths.map((month) => originalCounts[month].Management),
        backgroundColor: CATEGORY_COLORS.Management,
        borderWidth: 1,
        stack: "stack1",
        barThickness: 80,
        order: 2,
        hidden: hiddenDatasets.includes(0),
        datalabels: {
          display: function (context) {
            const isHidden =
              context.chart.data.datasets[context.datasetIndex].hidden;
            return !isHidden && context.dataset.data[context.dataIndex] > 0;
          },
          color: "#fff",
          font: { family: "Montserrat", weight: "bold", size: 10 },
          anchor: "center",
          align: "center",
          formatter: (_, ctx) => {
            const month = availableMonths[ctx.dataIndex];
            const v = originalCounts[month].Management;
            return v > 0 ? v : "";
          },
          backgroundColor: (ctx) =>
            ctx.dataset.data[ctx.dataIndex] > 0
              ? "rgba(0,0,0,0.6)"
              : "transparent",
          borderRadius: 4,
          padding: 1,
        },
      },
      {
        type: "bar",
        label: "Trainers",
        data: availableMonths.map((month) => originalCounts[month].Trainers),
        backgroundColor: CATEGORY_COLORS.Trainers,
        borderWidth: 1,
        stack: "stack1",
        barThickness: 80,
        order: 2,
        hidden: hiddenDatasets.includes(1),
        datalabels: {
          display: function (context) {
            const isHidden =
              context.chart.data.datasets[context.datasetIndex].hidden;
            return !isHidden && context.dataset.data[context.dataIndex] > 0;
          },
          color: "#fff",
          font: { family: "Montserrat", weight: "bold", size: 10 },
          anchor: "center",
          align: "center",
          formatter: (_, ctx) => {
            const month = availableMonths[ctx.dataIndex];
            const v = originalCounts[month].Trainers;
            return v > 0 ? v : "";
          },
          backgroundColor: (ctx) =>
            ctx.dataset.data[ctx.dataIndex] > 0
              ? "rgba(0,0,0,0.6)"
              : "transparent",
          borderRadius: 4,
          padding: 1,
        },
      },
      {
        type: "bar",
        label: "Trainees",
        data: availableMonths.map((month) => originalCounts[month].Trainees),
        backgroundColor: CATEGORY_COLORS.Trainees,
        borderWidth: 1,
        stack: "stack1",
        barThickness: 80,
        order: 2,
        hidden: hiddenDatasets.includes(2),
        datalabels: {
          display: function (context) {
            const isHidden =
              context.chart.data.datasets[context.datasetIndex].hidden;
            return !isHidden && context.dataset.data[context.dataIndex] > 0;
          },
          color: "#fff",
          font: { family: "Montserrat", weight: "bold", size: 10 },
          anchor: "center",
          align: "center",
          formatter: (_, ctx) => {
            const month = availableMonths[ctx.dataIndex];
            const v = originalCounts[month].Trainees;
            return v > 0 ? v : "";
          },
          backgroundColor: (ctx) =>
            ctx.dataset.data[ctx.dataIndex] > 0
              ? "rgba(0,0,0,0.6)"
              : "transparent",
          borderRadius: 4,
          padding: 1,
        },
      },
      {
        type: "bar",
        label: "Line CC",
        data: availableMonths.map((month) => originalCounts[month]["Line CC"]),
        backgroundColor: CATEGORY_COLORS["Line CC"],
        borderWidth: 1,
        stack: "stack1",
        barThickness: 80,
        order: 2,
        hidden: hiddenDatasets.includes(3),
        datalabels: {
          display: function (context) {
            const isHidden =
              context.chart.data.datasets[context.datasetIndex].hidden;
            return !isHidden && context.dataset.data[context.dataIndex] > 0;
          },
          color: "#fff",
          font: { family: "Montserrat", weight: "bold", size: 10 },
          anchor: "center",
          align: "center",
          formatter: (_, ctx) => {
            const month = availableMonths[ctx.dataIndex];
            const v = originalCounts[month]["Line CC"];
            return v > 0 ? v : "";
          },
          backgroundColor: (ctx) =>
            ctx.dataset.data[ctx.dataIndex] > 0
              ? "rgba(0,0,0,0.6)"
              : "transparent",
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
        borderWidth: 3, // Thicker line for better visibility
        pointRadius: 5, // Larger points
        pointBackgroundColor: "#FFFFFF", // White points with black border
        pointBorderColor: "#000000",
        pointBorderWidth: 2,
        tension: 0.1,
        fill: false,
        order: 1, // Ensure line is rendered on top of bars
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
          offset: 15, // More offset to avoid overlap
          formatter: (value) => (value > 0 ? value : ""),
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          borderRadius: 4,
          padding: 1,
        },
      },
    ];

    // Format month labels (e.g., "2025-01" -> "Jan 2025")
    const formattedLabels = availableMonths.map((month) => {
      const [year, monthNum] = month.split("-");
      const date = new Date(parseInt(year), parseInt(monthNum) - 1);
      const monthName = date.toLocaleDateString("en-US", { month: "short" });
      // return `${monthName} ${year}`;
      return `${monthName}`;
    });

    return {
      labels: formattedLabels,
      datasets,
      maxCount,
      totalHeadcounts,
    };
  }, [data, availableMonths, hiddenDatasets]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "top",
          labels: {
            filter: (item) => item.text !== "Total Headcount Line",
            font: { family: "Montserrat", size: 12 },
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
            return false; // Prevent default legend toggle
          },
        },
        title: {
          display: true,
          text: `Month wise Count - CC Crew`,
          font: { family: "Montserrat", size: 18, weight: "bold" },
          padding: { top: 10, bottom: 20 },
        },
        tooltip: {
          mode: "index",
          intersect: false,
          titleFont: { family: "Montserrat" },
          bodyFont: { family: "Montserrat" },
          footerFont: { family: "Montserrat", weight: "bold" },
          callbacks: {
            footer: (items) => {
              let sum = 0;
              items.forEach((i) => {
                if (i.datasetIndex < 4) {
                  const isHidden = i.chart.data.datasets[i.datasetIndex].hidden;
                  if (!isHidden) {
                    sum += i.parsed.y;
                  }
                }
              });
              return `Total: ${sum}`;
            },
          },
        },
        datalabels: { display: false },
      },
      scales: {
        x: {
          stacked: true,
          title: { display: false },
          ticks: {
            font: { family: "Montserrat", size: 11 },
            maxRotation: 45,
            minRotation: 45,
          },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          max: Math.ceil(chartData.maxCount * 1.2),
          ticks: {
            stepSize: Math.ceil(chartData.maxCount / 10),
            font: { family: "Montserrat", size: 12 },
            // Hide Y-axis ticks & labels
            display: false,
          },
          // Hide axis line & grid
          grid: { display: false },
          border: { display: false },
        },
        y1: {
          position: "right",
          beginAtZero: true,
          max: Math.ceil(chartData.maxCount * 1.2),
          ticks: {
            stepSize: Math.ceil(chartData.maxCount / 10),
            font: { family: "Montserrat", size: 12 },
            // Hide right Y-axis ticks & labels
            display: false,
          },
          // Hide axis line & grid
          grid: { display: false },
          border: { display: false },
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
          <AirplaneLoader message="Loading Month wise Count - CC Crew..." />
        </Box>
      </Paper>
    );
  }

  // No data state
  if (!data || data.length === 0 || availableMonths.length === 0) {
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
          No data available for Month wise Count - CC Crew.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      sx={{
        p: 2,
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

export default CCHeadCountChart;
