import { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Chart } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ChartDataLabels
);

const ParetoChart = ({ title, filteredData }) => {
  // Get unique duty groups
  const uniqueDutyGroups = [
    ...new Set(filteredData.map((item) => item.Duty_Group)),
  ];
  // Set default to 'NOAV' if it exists in uniqueDutyGroups, otherwise first available group or empty string
  const defaultDutyGroup = uniqueDutyGroups.includes("NOAV")
    ? "NOAV"
    : uniqueDutyGroups[0] || "";
  const [selectedDutyGroup, setSelectedDutyGroup] = useState(defaultDutyGroup);

  // Filter data based on selected duty group
  const chartData = filteredData.filter(
    (item) => item.Duty_Group === selectedDutyGroup
  );

  // Extract categories and values from filtered data
  const categories = chartData.map((item) => item.Activity_Code);
  const values = chartData.map((item) => item.Counts);

  // Define array of distinct colors for bars
  const barColors = [
    "rgba(255, 107, 107, 0.8)", // Red
    "rgba(116, 75, 162, 0.8)", // Purple
    "rgba(72, 187, 120, 0.8)", // Green
    "rgba(66, 153, 225, 0.8)", // Blue
    "rgba(237, 137, 47, 0.8)", // Orange
    "rgba(56, 178, 172, 0.8)", // Teal
    "rgba(214, 66, 141, 0.8)", // Pink
    "rgba(139, 92, 246, 0.8)", // Violet
    "rgba(245, 101, 101, 0.8)", // Coral
    "rgba(79, 70, 229, 0.8)", // Indigo
  ].slice(0, categories.length); // Limit to number of categories

  // Calculate cumulative percentages
  const total = values.reduce((sum, val) => sum + val, 0) || 1; // Avoid division by zero
  const cumulativePercentages = values.reduce((acc, val, index) => {
    const prevSum = index === 0 ? 0 : acc[index - 1];
    acc.push(prevSum + (val / total) * 100);
    return acc;
  }, []);

  // Handle no data case
  if (chartData.length === 0) {
    return (
      <Card
        sx={{
          mb: 1,
          background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            background: "linear-gradient(135deg, #feca57 0%, #ff6b6b 100%)",
            p: 1,
            color: "white",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: "1.2rem",
                textShadow: "0 2px 4px rgba(0,0,0,0.6)",
                fontFamily: "Montserrat",
              }}
            >
              {title}
            </Typography>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <Select
                value={selectedDutyGroup}
                onChange={(event) => setSelectedDutyGroup(event.target.value)}
                sx={{
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  color: "white",
                  borderRadius: "12px",
                  fontFamily: "Montserrat",
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "rgba(255, 255, 255, 0.3)",
                  },
                  "& .MuiSvgIcon-root": {
                    color: "white",
                  },
                }}
              >
                {uniqueDutyGroups.map((group) => (
                  <MenuItem key={group} value={group}>
                    {group}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>
        <CardContent
          sx={{
            p: 3,
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
          }}
        >
          <Box
            sx={{
              height: 320,
              width: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                color: "#666",
                fontFamily: "Montserrat",
                textAlign: "center",
              }}
            >
              No data available for the selected duty group
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  const data = {
    labels: categories,
    datasets: [
      {
        type: "bar",
        label: "Unavailability Count",
        fontFamily: "Montserrat",
        data: values,
        backgroundColor: barColors,
        borderColor: barColors.map((color) => color.replace("0.8", "1")),
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        yAxisID: "y",
      },
      {
        type: "line",
        label: "Cumulative",
        fontFamily: "Montserrat",
        data: cumulativePercentages,
        borderColor: "rgba(116, 75, 162, 1)",
        backgroundColor: "rgba(116, 75, 162, 0.1)",
        borderWidth: 3,
        fill: false,
        tension: 0.4,
        pointBackgroundColor: "rgba(116, 75, 162, 1)",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
        yAxisID: "y1",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        titleColor: "#ffffff",
        bodyColor: "#ffffff",
        borderColor: "rgba(255, 255, 255, 0.2)",
        borderWidth: 1,
        cornerRadius: 12,
        displayColors: true,
        fontFamily: "Montserrat",
        callbacks: {
          label: function (context) {
            if (context.datasetIndex === 0) {
              return `${context.dataset.label}: ${context.parsed.y} cases`;
            } else {
              return `${context.dataset.label}: ${context.parsed.y.toFixed(
                1
              )}%`;
            }
          },
        },
      },
      datalabels: {
        display: true,
        color: "#000",
        font: {
          family: "Montserrat",
          weight: "bold",
          size: 11,
        },
        formatter: (value, context) => {
          const datasetIndex = context.datasetIndex;
          if (datasetIndex === 0) {
            return value; // Show count values for bars
          } else {
            return value.toFixed(1) + "%"; // Show percentages for line
          }
        },
        anchor: "end",
        align: "bottom",
        offset: 6,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#000",
          font: {
            size: 11,
            weight: "700",
            family: "Montserrat",
          },
        },
      },
      y: {
        type: "linear",
        display: true,
        position: "left",
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
          drawBorder: false,
        },
        ticks: {
          color: "#ff6b6b",
          font: {
            weight: "700",
            family: "Montserrat",
          },
        },
      },
      y1: {
        type: "linear",
        display: false,
        position: "right",
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: "#764ba2",
          font: {
            weight: "500",
          },
          callback: function (value) {
            return value.toFixed(1) + "%";
          },
        },
        max: 100,
      },
    },
  };

  return (
    <Card
      sx={{
        mb: 1,
        background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
        borderRadius: "20px",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          background: "linear-gradient(135deg, #feca57 0%, #ff6b6b 100%)",
          p: 1,
          color: "white",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: "1.2rem",
              textShadow: "0 2px 4px rgba(0,0,0,0.6)",
              fontFamily: "Montserrat",
            }}
          >
            {title}
          </Typography>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={selectedDutyGroup}
              onChange={(event) => setSelectedDutyGroup(event.target.value)}
              sx={{
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                color: "white",
                borderRadius: "12px",
                fontFamily: "Montserrat",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "rgba(255, 255, 255, 0.3)",
                },
                "& .MuiSvgIcon-root": {
                  color: "white",
                },
              }}
            >
              {uniqueDutyGroups.map((group) => (
                <MenuItem key={group} value={group}>
                  {group}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>
      <CardContent
        sx={{
          p: 3,
          background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        }}
      >
        <Box sx={{ height: 320, width: "100%" }}>
          <Chart type="bar" data={data} options={options} />
        </Box>
      </CardContent>
    </Card>
  );
};

export default ParetoChart;
