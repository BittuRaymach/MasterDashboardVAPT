import { Box, Card, Typography, CircularProgress } from "@mui/material";
import Chart from "react-apexcharts";
import { useNavigate } from "react-router-dom";

const ProductivityChart = ({ productivityData, status }) => {
  const navigate = useNavigate();

  // Get current month in "YYYY-MM" format (e.g., "2025-05")
  const currentDate = new Date();
  const currentMonthYear = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1
  ).padStart(2, "0")}`;

  // Filter data for the current month
  const currentMonthData = productivityData?.filter(
    (item) => item.MonthYear === currentMonthYear
  );

  // Get unique fleet types from the filtered data
  const uniqueFleetTypes = [
    ...new Set(currentMonthData?.map((item) => item.FleetType) || []),
  ];

  // Helper function to filter data based on FleetType and CrewStatus
  const filterDataByRank = (fleetType, crewStatus) =>
    currentMonthData?.filter(
      (item) =>
        item.FleetType === fleetType && crewStatus.includes(item.CrewStatus)
    );

  // Helper function to calculate the average of 'Active_Hours' for filtered data by CrewRank
  const avgFlightHoursByRank = (data, rankCode) => {
    const filtered = data?.filter((item) => item.CrewRank === rankCode);
    const totalFlightHours = filtered?.reduce(
      (total, item) => total + parseFloat(item["Act > 10_Hours"] || 0),
      0
    );
    return filtered?.length > 0 ? totalFlightHours / filtered.length : 0;
  };

  // Generate series data dynamically based on unique fleet types
  const series = uniqueFleetTypes.map((fleetType) => {
    const filteredData = filterDataByRank(fleetType, [
      "Line Crew",
      "Expat Line Crew",
    ]);

    return {
      name: fleetType,
      data: ["CP", "FO", "SCC", "CC"].map((rank) =>
        avgFlightHoursByRank(filteredData, rank).toFixed(1)
      ),
    };
  });

  // Define colors for different fleet types
  const getColors = (length) => {
    const baseColors = [
      "#D32F2F",
      "#1976D2",
      "#388E3C",
      "#FFA000",
      "#7B1FA2",
      "#00796B",
    ];
    return baseColors.slice(0, length);
  };

  const chartData = {
    series,
    options: {
      chart: {
        type: "bar",
        stacked: true,
        toolbar: { show: false },
      },
      plotOptions: {
        bar: {
          columnWidth: "60%",
        },
      },
      xaxis: {
        categories: ["CP", "FO", "SCC", "CC"],
        labels: {
          style: {
            fontSize: "12px",
            fontWeight: "bold",
            fontFamily: "Montserrat",
          },
        },
      },
      yaxis: {
        stepSize: "5",
        show: false,
        labels: {
          formatter: (val) => `${val.toFixed(1)}`,
        },
      },
      legend: {
        position: "top",
        horizontalAlign: "center",
        fontSize: "12px",
        fontWeight: "bold",
        fontFamily: "Montserrat",
      },
      colors: getColors(uniqueFleetTypes.length),
      tooltip: {
        y: {
          formatter: (val) => `${val.toFixed(1)}`,
        },
      },
    },
  };

  const handleOnClick = () => {
    navigate("/operational-statistics");
  };

  return (
    <Card
      sx={{
        padding: "8px",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        boxShadow: 6,
        borderRadius: "12px",
        overflow: "hidden",
        height: "auto",
        cursor: "pointer",
      }}
      onClick={handleOnClick}
    >
      <Typography
        variant="h6"
        sx={{
          textAlign: "center",
          fontWeight: "bold",
          color: "#333",
          fontFamily: "Montserrat",
          marginBottom: 1,
          fontSize: { xs: "16px", sm: "18px" },
        }}
      >
        Operational Productivity (Checkout Hours)
      </Typography>
      {status === "loading" ? (
        <CircularProgress
          size={40}
          sx={{ display: "block", margin: "15px auto", color: "#ff6423" }}
        />
      ) : !currentMonthData?.length ? (
        <Typography
          sx={{ textAlign: "center", fontSize: "14px", fontWeight: "bold" }}
        >
          Data Not Available for Current Month
        </Typography>
      ) : (
        <Box sx={{ height: { xs: 180, sm: 180, md: 200 } }}>
          <Chart
            options={chartData.options}
            series={chartData.series}
            type="bar"
            height="100%"
          />
        </Box>
      )}
    </Card>
  );
};

export default ProductivityChart;
