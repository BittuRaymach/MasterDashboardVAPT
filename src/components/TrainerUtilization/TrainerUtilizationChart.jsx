import { Box, Skeleton, Typography } from "@mui/material";
import { Bar } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels"; // Import the plugin
import { Chart as ChartJS, registerables } from "chart.js";

// Register Chart.js components and the datalabels plugin
ChartJS.register(...registerables, ChartDataLabels);

const TrainerUtilizationChart = ({ filteredData, status }) => {
  const aggregateDataByInstructorType = (data, field, hideForLTC = false) => {
    const aggregation = {
      DE: { sum: 0, count: 0 },
      TRI: { sum: 0, count: 0 },
      LTC: { sum: 0, count: 0 },
    };

    data.forEach((item) => {
      if (item.TrainerType in aggregation) {
        let value = parseFloat(item[field]) || 0;
        if (hideForLTC && item.TrainerType === "LTC") {
          value = 0;
        }
        aggregation[item.TrainerType].sum += value;
        if (value > 0) {
          aggregation[item.TrainerType].count += 1;
        }
      }
    });

    return Object.values(aggregation).map((entry) =>
      entry.count > 0 ? (entry.sum / entry.count).toFixed(2) : 0
    );
  };

  const chartData = {
    labels: ["DE", "TRI", "LTC"],
    datasets: [
      {
        label: "SIM Hours",
        data: aggregateDataByInstructorType(filteredData, "SIMHours", true),
        backgroundColor: "#FA6209CC",
        borderColor: "#E25808",
        borderWidth: 1,
        hoverBackgroundColor: "#E25808",
        hoverBorderColor: "#C94607",
        barPercentage: 0.9,
        fontFamily: "Montserrat",
      },
      {
        label: "TRG FLT",
        data: aggregateDataByInstructorType(filteredData, "FLTHours"),
        backgroundColor: "#d32f2fcc",
        borderColor: "#B82828",
        borderWidth: 1,
        hoverBackgroundColor: "#B82828",
        hoverBorderColor: "#9F2020",
        fontFamily: "Montserrat",
      },
      {
        label: "TRG Total",
        data: aggregateDataByInstructorType(filteredData, "TotalTrg", true),
        backgroundColor: "#00c1d4cc",
        borderColor: "#00AABD",
        borderWidth: 1,
        hoverBackgroundColor: "#00AABD",
        hoverBorderColor: "#008D9E",
        fontFamily: "Montserrat",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          font: {
            family: "Montserrat",
          },
        },
      },
      tooltip: {
        enabled: true,
        animation: {
          duration: 0,
        },
        mode: "nearest",
        intersect: false,
      },
      datalabels: {
        // Configure data labels
        color: "#ffffff", // Set label color to white
        anchor: "center", // Position labels at the end of the bars
        align: "center", // Align labels above the bars
        font: {
          family: "Montserrat",
          size: 14,
          weight: "medium",
        },
        formatter: (value) => (value > 0 ? value : ""), // Only show labels for non-zero values
      },
    },
    scales: {
      x: {
        beginAtZero: true,
      },
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(0, 0, 0, 0)",
        },
      },
    },
    elements: {
      bar: {
        borderRadius: 4,
        hoverBorderWidth: 4,
      },
    },
    animation: {
      duration: 1,
    },
    hover: {
      animationDuration: 0,
    },
    aspectRatio: 2,
  };

  return (
    <Box
      sx={{
        boxShadow: 8,
        height: "380px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "25px",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          mb: 2,
        }}
      >
        <Box sx={{ flex: 1, height: 4, bgcolor: "#c71b27ff" }} />
        <Typography
          variant="h6"
          fontFamily="Montserrat"
          fontWeight="bold"
          sx={{
            mx: 2,
            color: "#c71b27ff",
            textAlign: "center",
            letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          Training Hours
        </Typography>
        <Box sx={{ flex: 1, height: 4, bgcolor: "#c71b27ff" }} />
      </Box>
      {status === "loading" ? (
        <Skeleton
          variant="rectangular"
          animation="wave"
          sx={{
            height: "100%",
            width: "100%",
            borderRadius: 4,
          }}
        />
      ) : filteredData.length === 0 ? (
        <Typography variant="h6" color="textSecondary" fontFamily="Montserrat">
          Data not available
        </Typography>
      ) : (
        <Box sx={{ width: "100%", height: "100%", position: "relative" }}>
          <Bar data={chartData} options={options} />
        </Box>
      )}
    </Box>
  );
};

export default TrainerUtilizationChart;