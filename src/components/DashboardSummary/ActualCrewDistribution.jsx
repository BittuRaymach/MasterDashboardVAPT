import {
  Box,
  Card,
  Divider,
  Typography,
  CircularProgress,
} from "@mui/material";
import ReactApexChart from "react-apexcharts";

const ActualCrewDistribution = ({ actualCrewHourData, status }) => {
  // Helper function to filter data based on FleetType and CrewStatus
  const filterDataByRank = (fleetType, crewStatus) =>
    actualCrewHourData?.filter(
      (item) => item.FleetType === fleetType && item.CrewStatus === crewStatus
    );

  // Filter data for B737 and A320 Line_Crew
  const filteredB737Data = filterDataByRank("B737", "Line_Crew");
  const filteredA320Data = filterDataByRank("A320", "Line_Crew");

  // Define categories for the x-axis
  const categories = [
    "0-10",
    "10-20",
    "20-30",
    "30-40",
    "40-50",
    "50-60",
    "60-70",
    "70-80",
    "80-90",
    "90+",
  ];

  // Generate series data dynamically based on categories
  const generateSeriesData = (data) =>
    categories.map((category) => {
      const key = `FLT_${category.replace("-", "_").replace("+", "plus")}`;
      return data?.reduce((sum, item) => sum + Number(item[key] || 0), 0);
    });

  // Generate series data for each fleet type
  const seriesB737 = generateSeriesData(filteredB737Data);
  const seriesA320 = generateSeriesData(filteredA320Data);

  // Chart configuration
  const chartState = {
    series: [
      {
        name: "B737",
        data: seriesB737,
      },
      {
        name: "A320",
        data: seriesA320,
      },
    ],
    options: {
      colors: ["#D32F2F", "#1976D2"],
      chart: {
        type: "bar",
        stacked: true,
        toolbar: {
          show: false,
        },
      },
      plotOptions: {
        bar: {
          horizontal: false,
        },
      },
      dataLabels: {
        enabled: true,
        formatter: (val) => `${val}`,
        style: {
          fontSize: "12px",
          colors: ["#ffffff"],
        },
      },
      xaxis: {
        categories,
        labels: {
          style: {
            colors: "#000",
          },
        },
      },
      yaxis: {
        stepSize: "5",
        show: false, // Hides the y-axis completely
      },
      tooltip: {
        theme: "light",
        y: {
          formatter: (value) => `${value} crew`,
        },
      },
      legend: {
        position: "top",
        fontSize: "14px",
        fontWeight: "bold",
      },
    },
  };

  return (
    <Card
      sx={{
        padding: "16px",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        boxShadow: 8,
        borderRadius: "16px",
        overflow: "hidden",
        height: { xs: "auto", sm: "20vh", md: "30vh" },
      }}
    >
      <Typography
        variant="h6"
        sx={{
          textAlign: "center",
          fontWeight: "bold",
          marginBottom: 1,
        }}
      >
        Actual Crew Hours Distribution
      </Typography>

      <Divider sx={{ backgroundColor: "#3e98c7" }} />
      {status === "loading" ? (
        <CircularProgress
          size={40}
          thickness={5}
          sx={{ display: "block", margin: "20px auto", color: "#ff6423" }}
        />
      ) : actualCrewHourData?.length === 0 ? (
        <Typography
          sx={{ textAlign: "center", fontSize: "16px", fontWeight: "bold" }}
        >
          Data Not Available
        </Typography>
      ) : (
        <Box sx={{ height: { xs: 250, sm: 100, md: 210 } }}>
          <ReactApexChart
            options={chartState.options}
            series={chartState.series}
            type="bar"
            height="100%"
          />
        </Box>
      )}
    </Card>
  );
};

export default ActualCrewDistribution;
