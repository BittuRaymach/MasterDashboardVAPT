import { useMemo, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { Box } from "@mui/material";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ControlUncontrolTrendChart = ({ data }) => {
  const chartRef = useRef(null);
  
  // Process data for Chart.js
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        datasets: [],
      };
    }

    // Group data by date
    const groupedData = {};
    data.forEach((item) => {
      const date = item.DutyDate;
      if (!groupedData[date]) {
        groupedData[date] = {
          Controllable: 0,
          Uncontrollable: 0,
        };
      }
      const percentage = (item.NA_CrewCount / item.TotalCrew) * 100;
      groupedData[date][item.NA_Category] = percentage.toFixed(1);
    });

    const dates = Object.keys(groupedData).sort();
    const labels = dates.map((date) => {
      const dateObj = new Date(date);
      return dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
      });
    });

    const controllableData = dates.map((date) =>
      parseFloat(groupedData[date].Controllable)
    );
    const uncontrollableData = dates.map((date) =>
      parseFloat(groupedData[date].Uncontrollable)
    );

    return {
      labels,
      datasets: [
        {
          label: "Controllable",
          data: controllableData,
          borderColor: "#3f51b5",
          backgroundColor: "rgba(63, 81, 181, 0.1)",
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBackgroundColor: "#3f51b5",
          pointBorderColor: "#ffffff",
          pointBorderWidth: 2,
          fill: true,
        },
        {
          label: "Uncontrollable",
          data: uncontrollableData,
          borderColor: "#f50057",
          backgroundColor: "rgba(245, 0, 87, 0.1)",
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBackgroundColor: "#f50057",
          pointBorderColor: "#ffffff",
          pointBorderWidth: 2,
          fill: true,
        },
      ],
    };
  }, [data]);

  // Chart options for Chart.js
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        align: "center",
        labels: {
          font: {
            family: "Montserrat",
            size: 12,
            weight: 600,
          },
          color: "#000",
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,
          boxWidth: 16,
          boxHeight: 16,
        },
      },
      tooltip: {
        mode: "index",
        intersect: false,
        backgroundColor: "white",
        titleColor: "#000",
        bodyColor: "#000",
        borderColor: "rgba(0, 0, 0, 0.1)",
        borderWidth: 1,
        titleFont: {
          family: "Montserrat",
          size: 14,
          weight: 600,
        },
        bodyFont: {
          family: "Montserrat",
          size: 13,
          weight: 500,
        },
        padding: 10,
        cornerRadius: 6,
        displayColors: true,
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${context.parsed.y.toFixed(1)}%`;
          },
          title: function (context) {
            return context[0].label;
          },
        },
      },
      title: {
        display: false,
      },
      datalabels: {
        display: false, // Show data labels plugin configuration:
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          font: {
            family: "Montserrat",
            size: 11,
            weight: 600,
          },
          color: "#000",
          maxRotation: 45,
          minRotation: 45,
        },
      },
      y: {
        min: 0,
        max: useMemo(() => {
          if (!chartData.datasets || chartData.datasets.length === 0) return 10;

          const allValues = chartData.datasets.flatMap(
            (dataset) => dataset.data
          );
          const maxValue = Math.max(...allValues);
          return Math.ceil(maxValue / 5) * 5 + 5;
        }, [chartData]),
        ticks: {
          stepSize: 5,
          font: {
            family: "Montserrat",
            size: 11,
            weight: 600,
          },
          color: "#000",
          callback: function (value) {
            return value + "%";
          },
        },
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
          drawBorder: false,
          drawTicks: false,
          borderDash: [3, 3],
        },
      },
    },
    interaction: {
      mode: "nearest",
      axis: "x",
      intersect: false,
    },
    elements: {
      point: {
        hoverBackgroundColor: "#ffffff",
      },
    },
  };

  return (
    <Box
      sx={{
        height: "300px",
        width: "100%",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        p: 2,
        boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
        borderRadius: "12px",
        border: "1px solid rgba(0, 0, 0, 0.05)",
      }}
    >
      <Line 
        ref={chartRef}
        data={chartData} 
        options={chartOptions}
        key={JSON.stringify(chartData)}
      />
    </Box>
  );
};

export default ControlUncontrolTrendChart;