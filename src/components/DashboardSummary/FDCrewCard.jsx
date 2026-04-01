import { Box, Card, CircularProgress, Typography } from "@mui/material";
import Chart from "react-apexcharts";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const FDCrewCard = ({ fdData, status }) => {
  const [grossCount, setGrossCount] = useState(0);
  const [traineesCount, setTraineesCount] = useState(0);
  const [barChartData, setBarChartData] = useState([]);
  const [fleetTypes, setFleetTypes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Get the current month and year in "YYYY-MM" format
    const now = new Date();
    const currentMonthYear = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;

    // Ensure fdData is an array and filter for the current month_year
    const dataArray = Array.isArray(fdData)
      ? fdData.filter((item) => item?.month_year === currentMonthYear)
      : [];

    if (dataArray?.length) {
      // Extract unique fleet types dynamically from the filtered data
      const fleets = [
        ...new Set(
          dataArray
            .filter((item) => ["CP", "FO"].includes(item.RankCode))
            .map((item) => item.FleetType)
        ),
      ];
      setFleetTypes(fleets);

      // Calculate Gross Counts for CP and FO only (using filtered data)
      const gross = dataArray
        .filter((item) => ["CP", "FO"].includes(item?.RankCode))
        .reduce((acc, item) => acc + Number(item.HeadCount || 1), 0);
      setGrossCount(gross);

      // Calculate Trainee Count for CP and FO only (using filtered data)
      const operationalTraineesCount = dataArray
        .filter(
          (item) =>
            ["CP", "FO"].includes(item.RankCode) &&
            ["FUT", "CUT"].includes(item.CrewStatus)
        )
        .reduce((acc, item) => acc + Number(item.HeadCount || 1), 0);
      setTraineesCount(operationalTraineesCount);

      // Calculate Bar Chart Data (using filtered data)
      const chartData = ["CP", "FO"].map((rank) => ({
        name: rank,
        data: fleets.map((fleet) =>
          dataArray
            .filter(
              (item) =>
                item.FleetType === fleet &&
                item.RankCode === rank &&
                [
                  "Line Crew",
                  "Trainer",
                  "Expat Line Crew",
                  "Management",
                ].includes(item.CrewStatus)
            )
            .reduce((acc, item) => acc + Number(item.HeadCount || 1), 0)
        ),
      }));
      setBarChartData(chartData);
    } else {
      // Reset state if no data for the current month
      setGrossCount(0);
      setTraineesCount(0);
      setBarChartData([]);
      setFleetTypes([]);
    }
  }, [fdData]);

  const handleOnClick = () => {
    navigate("/fd-head-gross-count");
  };

  // Bar Chart Options (remain the same)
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
          fontFamily: "montserrat",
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
      fontFamily: "montserrat",
      offsetX: 0,
      offsetY: 5,
    },
    colors: ["#4CAF50", "#FF9800"],
    tooltip: {
      y: {
        formatter: (value) => `${value}`,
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
          color: "#333",
          fontFamily: "Montserrat",
          fontWeight: "bold",
          marginBottom: 0.5,
          fontSize: { xs: "16px", sm: "18px" },
        }}
      >
        Flight Deck
      </Typography>

      {status === "loading" ? (
        <CircularProgress
          size={35}
          thickness={5}
          sx={{ display: "block", margin: "15px auto", color: "#ff6423" }}
        />
      ) : fdData?.length === 0 ? (
        <Typography
          sx={{ textAlign: "center", fontSize: "14px", fontWeight: "bold" }}
        >
          No Data Available for Current Month
        </Typography>
      ) : (
        <>
          {/* Small Cards for "Gross" and "Operational Crew" */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            {/* Gross Card */}
            <Box
              sx={{
                flex: "1",
                marginRight: "6px",
                background: "#6b8aa7",
                padding: "2px 8px",
                borderRadius: "8px",
                boxShadow: "0 1px 6px rgba(0, 0, 0, 0.1)",
                textAlign: "center",
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: "bold",
                  fontFamily: "Montserrat",
                  color: "#e0f7fa",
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

            {/* Operational Crew Card */}
            <Box
              sx={{
                flex: "1",
                marginLeft: "6px",
                background: "#36677a",
                padding: "2px 8px",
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
                {traineesCount}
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
              variant="subtitle2"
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

export default FDCrewCard;
