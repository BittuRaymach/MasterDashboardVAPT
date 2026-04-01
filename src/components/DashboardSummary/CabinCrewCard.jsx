import { Box, Card, Typography, CircularProgress } from "@mui/material";
import Chart from "react-apexcharts";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const CabinCrewCard = ({ ccData, status }) => {
  const [grossCount, setGrossCount] = useState(0);
  const [traineeCount, setTraineeCount] = useState(0);
  const [fleetTypes, setFleetTypes] = useState([]);
  const [barChartData, setBarChartData] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Get current month and year in YYYY-MM format
    const currentDate = new Date();
    const currentMonthYear = `${currentDate.getFullYear()}-${String(
      currentDate.getMonth() + 1
    ).padStart(2, "0")}`; // e.g., "2025-05"

    // Ensure ccData is an array and filter for current month
    const dataArray = Array.isArray(ccData) ? ccData : [ccData];
    const currentMonthData = dataArray.filter(
      (item) => item.month_year === currentMonthYear
    );

    if (currentMonthData?.length) {
      // Extract unique fleet types dynamically for CC and SCC only
      const fleets = [
        ...new Set(
          currentMonthData
            .filter((item) => ["CC", "SCC"].includes(item.RankCode))
            .map((item) => item.FleetType)
        ),
      ];
      setFleetTypes(fleets);

      // Calculate Gross Counts for CC, SCC, TRCC
      const gross = currentMonthData
        .filter((item) => ["CC", "SCC", "TRCC"].includes(item.RankCode))
        .reduce((acc, item) => acc + (Number(item.HeadCount) || 1), 0); // Default to 1 if HeadCount is absent
      setGrossCount(gross);

      // Calculate Trainee Count for TRCC
      const operationalTraineeCount = currentMonthData
        .filter((item) => item.RankCode === "TRCC")
        .reduce((acc, item) => acc + (Number(item.HeadCount) || 1), 0);
      setTraineeCount(operationalTraineeCount);

      // Calculate Bar Chart Data
      const chartData = [
        {
          name: "CC",
          data: fleets.map((fleet) =>
            currentMonthData
              .filter(
                (item) =>
                  item.FleetType === fleet &&
                  item.RankCode === "CC" &&
                  item.CrewStatus === "Line Crew"
              )
              .reduce((acc, item) => acc + (Number(item.HeadCount) || 1), 0)
          ),
        },
        {
          name: "SCC",
          data: fleets.map((fleet) =>
            currentMonthData
              .filter(
                (item) =>
                  item.FleetType === fleet &&
                  item.RankCode === "SCC" &&
                  item.CrewStatus === "Line Crew"
              )
              .reduce((acc, item) => acc + (Number(item.HeadCount) || 1), 0)
          ),
        },
      ];
      setBarChartData(chartData);
    } else {
      // Reset state if no data for current month
      setFleetTypes([]);
      setGrossCount(0);
      setTraineeCount(0);
      setBarChartData([]);
    }
  }, [ccData]);

  const handleOnClick = () => {
    navigate("/cc-head-gross-count");
  };

  // Bar Chart Options
  const barChartOptions = {
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
      zoom: { enabled: true },
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          legend: {
            position: "bottom",
            offsetX: -10,
            offsetY: 0,
          },
        },
      },
    ],
    plotOptions: {
      bar: {
        horizontal: true,
        columnWidth: "50%",
      },
    },
    xaxis: {
      categories: fleetTypes,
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
    fill: {
      opacity: 1,
    },
    legend: {
      position: "top",
      horizontalAlign: "center",
      fontSize: "12px",
      fontWeight: "bold",
      fontFamily: "Montserrat",
      offsetX: 0,
      offsetY: 5,
    },
    colors: ["#4CAF50", "#FF9800"],
    tooltip: {
      y: {
        formatter: (value) => `${value} Crew Members`,
      },
    },
  };

  return (
    <Card
      sx={{
        padding: "8px",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        boxShadow: 6,
        borderRadius: "12px",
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
          marginBottom: 0.5,
          fontSize: { xs: "16px", sm: "18px" },
        }}
      >
        Cabin Crew
      </Typography>

      {status === "loading" ? (
        <CircularProgress
          size={35}
          thickness={5}
          sx={{ display: "block", margin: "15px auto", color: "#ff6423" }}
        />
      ) : ccData?.length === 0 ? (
        <Typography
          sx={{ textAlign: "center", fontSize: "14px", fontWeight: "bold" }}
        >
          Data Not Available for Current Month
        </Typography>
      ) : (
        <>
          {/* Cards for GROSS and TRAINEES */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <Box
              sx={{
                flex: "1",
                marginRight: "6px",
                background: "#6b8aa7",
                padding: "4px 10px",
                borderRadius: "8px",
                boxShadow: "0 1px 6px rgba(0, 0, 0, 0.1)",
                textAlign: "center",
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: "bold",
                  color: "#e0f7fa",
                  fontFamily: "Montserrat",
                  fontSize: "12px",
                }}
              >
                GROSS
              </Typography>
              <Typography
                variant="h7"
                sx={{
                  fontWeight: "bold",
                  color: "#e0f7fa",
                  fontFamily: "Montserrat",
                  fontSize: "14px",
                }}
              >
                {grossCount}
              </Typography>
            </Box>

            <Box
              sx={{
                flex: "1",
                marginLeft: "6px",
                background: "#36677a",
                padding: "4px 10px",
                borderRadius: "8px",
                boxShadow: "0 1px 6px rgba(0, 0, 0, 0.1)",
                textAlign: "center",
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: "bold",
                  color: "#e0f7fa",
                  fontFamily: "Montserrat",
                  fontSize: "12px",
                }}
              >
                TRAINEES
              </Typography>
              <Typography
                variant="h7"
                sx={{
                  fontWeight: "bold",
                  color: "#e0f7fa",
                  fontFamily: "Montserrat",
                  fontSize: "14px",
                }}
              >
                {traineeCount}
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              background: "#DDA0DD",
              boxShadow: "0 1px 6px rgba(0, 0, 0, 0.1)",
              padding: "1px 12px",
              borderRadius: "5px",
              textAlign: "center",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography
              variant="subtitle2" // Changed to subtitle2 for consistency with gross/trainee cards
              sx={{
                fontWeight: "bold",
                color: "#000",
                fontFamily: "Montserrat",
                fontSize: "12px",
              }}
            >
              Operational Crew
            </Typography>
          </Box>

          {/* Bar Chart */}
          <Box sx={{ height: { xs: 180, sm: 180, md: 140 } }}>
            <Chart
              options={barChartOptions}
              series={barChartData}
              type="bar"
              height="100%"
            />
          </Box>
        </>
      )}
    </Card>
  );
};

export default CabinCrewCard;
