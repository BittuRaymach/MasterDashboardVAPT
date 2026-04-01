import {
  Box,
  Card,
  Divider,
  Typography,
  CircularProgress,
} from "@mui/material";
import Chart from "react-apexcharts";
import { useNavigate } from "react-router-dom";

const DailyCrewStatusChartFD = ({ dailyCrewData, status }) => {
  const navigate = useNavigate();
  const categories = ["FLT", "SBY", "DH", "TRG", "N/A"];

  // Map API Category to short names
  const categoryMap = {
    "Crew On Flight Duty": "FLT",
    "Crew On Standby": "SBY",
    "Crew Doing DH": "DH",
    "Crew On Training": "TRG",
    "Crew Not Available": "N/A",
  };
  // Get dynamic current month in YYYY-MM format
  const getCurrentMonth = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0"); // Months are 0-based, so +1
    return `${year}-${month}`;
  };

  // Group data by FleetType and Category
  const processChartData = (data) => {
    const seriesMap = {};

    // Filter data for current month (May 2025) and CrewType "FD"
    const currentMonth = getCurrentMonth();
    const filteredData = data?.filter(
      (item) => item.Date.startsWith(currentMonth) && item.CrewType === "FD"
    );

    filteredData?.forEach((item) => {
      const { FleetType, Rank, Category } = item;
      if (Rank !== "CP" && Rank !== "FO") return; // Only include data for Rank "CP" and "FO"
      const groupKey = `${FleetType}`;

      if (!seriesMap[groupKey]) {
        seriesMap[groupKey] = { name: groupKey, data: [0, 0, 0, 0, 0] };
      }

      // Map API Category to short name and then to index
      const shortCategory = categoryMap[Category];
      const categoryIndex = categories.indexOf(shortCategory);
      if (categoryIndex !== -1) {
        seriesMap[groupKey].data[categoryIndex] += 1; // Increment count for the category
      }
    });

    return {
      series: Object.values(seriesMap),
      categories,
    };
  };

  // Generate chart data
  const { series, categories: chartCategories } =
    processChartData(dailyCrewData);

  const chartOptions = {
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        columnWidth: "55%",
      },
    },
    xaxis: {
      categories: chartCategories,
      stepSize: "150",
      labels: {
        show: false,
        style: {
          fontSize: "11px",
          fontWeight: "bold",
          fontFamily: "Montserrat",
        },
      },
    },
    yaxis: {
      labels: {
        style: {
          fontSize: "11px",
          fontWeight: "bold",
          fontFamily: "Montserrat",
        },
      },
    },
    legend: {
      position: "top",
      horizontalAlign: "center",
      fontWeight: "bold",
      fontSize: "12px",
      fontFamily: "Montserrat",
    },
    colors: ["#D32F2F", "#1976D2", "#388E3C"],
    tooltip: {
      y: { formatter: (val) => `${val} Crew` },
    },
  };

  const handleOnClick = () => {
    navigate("/crew-utilization");
  };

  return (
    <Card
      sx={{
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        boxShadow: 6,
        borderRadius: "12px",
        padding: 1,
        height: "auto",
        cursor: "pointer",
      }}
      onClick={handleOnClick}
    >
      <Typography
        variant="h7"
        component="div"
        gutterBottom
        sx={{
          fontWeight: 700,
          textAlign: "center",
          color: "#333",
          fontFamily: "Montserrat",
          fontSize: { xs: "16px", sm: "18px" },
        }}
      >
        Daily Crew Status (FD)
      </Typography>

      <Divider sx={{ backgroundColor: "#3e98c7", marginBottom: 1 }} />

      {status === "loading" ? (
        <CircularProgress
          size={35}
          thickness={5}
          sx={{ display: "block", margin: "15px auto", color: "#ff6423" }}
        />
      ) : status === "error" ? (
        <Typography
          sx={{ textAlign: "center", fontSize: "14px", fontWeight: "bold" }}
        >
          Error loading data
        </Typography>
      ) : !dailyCrewData || dailyCrewData.length === 0 ? (
        <Typography
          sx={{ textAlign: "center", fontSize: "14px", fontWeight: "bold" }}
        >
          No Data Available
        </Typography>
      ) : (
        <Box sx={{ height: { xs: 180, sm: 180, md: 200 } }}>
          <Chart
            options={chartOptions}
            series={series}
            type="bar"
            height="100%"
          />
        </Box>
      )}
    </Card>
  );
};

export default DailyCrewStatusChartFD;
