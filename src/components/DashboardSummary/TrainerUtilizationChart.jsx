import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTrainerHours } from "../../app/features/TrainerUtilization/getTrainerHoursSlice";
import { Box, Card, CircularProgress, Typography } from "@mui/material";
import Chart from "react-apexcharts";
import { useNavigate } from "react-router-dom";

const TrainerUtilizationChart = () => {
  const dispatch = useDispatch();
  const { data, status } = useSelector((state) => state.trainerHours);
  const navigate = useNavigate();
  const [filterData, setFilterData] = useState([]);

  // Filter data for the current month and year
  useEffect(() => {
    const currentMonthYear = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });

    const filtered = data.filter((item) => {
      if (!item?.Month || item.DataType !== "A") return false;
      const [year, month] = item.Month.split("-").map(Number);
      const itemMonthYear = new Date(year, month - 1).toLocaleDateString(
        "en-US",
        {
          year: "numeric",
          month: "long",
        }
      );
      return itemMonthYear === currentMonthYear;
    });

    setFilterData(filtered);
  }, [data]);

  // Fetch data initially and every 30 minutes
  useEffect(() => {
    const fetchData = () => {
      if (status === "idle") {
        dispatch(fetchTrainerHours());
      }
    };

    fetchData();
    const intervalId = setInterval(fetchData, 1800000); // 30 minutes

    return () => clearInterval(intervalId);
  }, [dispatch, status]);

  // Aggregate data by instructor type
  const aggregateDataByInstructorType = (data, field, hideForLTC = false) => {
    const aggregation = {
      DE: { sum: 0, count: 0 },
      TRI: { sum: 0, count: 0 },
      LTC: { sum: 0, count: 0 },
    };

    data.forEach((item) => {
      if (item.TrainerType in aggregation) {
        const value = Number.parseFloat(item[field]) || 0;
        const adjustedValue =
          hideForLTC && item.TrainerType === "LTC" ? 0 : value;
        aggregation[item.TrainerType].sum += adjustedValue;
        if (adjustedValue > 0) {
          aggregation[item.TrainerType].count += 1;
        }
      }
    });

    return Object.values(aggregation).map((entry) =>
      entry.count > 0 ? Number((entry.sum / entry.count).toFixed(2)) : 0
    );
  };

  // Chart data configuration for ApexCharts
  const chartData = {
    series: [
      {
        name: "Avg SIM Hours",
        data: aggregateDataByInstructorType(filterData, "SIMHours", true),
      },
      {
        name: "TRG FLT",
        data: aggregateDataByInstructorType(filterData, "FLTHours"),
      },
      {
        name: "Non TRG Total",
        data: aggregateDataByInstructorType(filterData, "TotalNonTrg"),
      },
    ],
  };

  // Prepare data for annotations
  const simData = {
    DE: chartData.series[0]?.data[0] || 0,
    TRI: chartData.series[0]?.data[1] || 0,
    LTC: chartData.series[0]?.data[2] || 0,
  };
  const fltData = {
    DE: chartData.series[1]?.data[0] || 0,
    TRI: chartData.series[1]?.data[1] || 0,
    LTC: chartData.series[1]?.data[2] || 0,
  };
  const trgTotalData = {
    DE: chartData.series[2]?.data[0] || 0,
    TRI: chartData.series[2]?.data[1] || 0,
    LTC: chartData.series[2]?.data[2] || 0,
  };

  // Calculate total for each bar (category)
  const totalData = {
    DE: simData.DE + fltData.DE + trgTotalData.DE,
    TRI: simData.TRI + fltData.TRI + trgTotalData.TRI,
    LTC: simData.LTC + fltData.LTC + trgTotalData.LTC,
  };

  const options = {
    chart: {
      type: "bar",
      stacked: true,
      fontFamily: "Montserrat",
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        horizontal: false,
        columnWidth: "40%",
      },
    },
    dataLabels: {
      enabled: true,
      textAnchor: "middle",
      formatter: (val) => (val === 0 ? "" : val),
      style: {
        fontFamily: "Montserrat",
        fontSize: "12px",
        fontWeight: "medium",
        colors: ["#fff"],
      },
      offsetY: 0,
      dropShadow: {
        enabled: true,
        top: 1,
        left: 1,
        blur: 1,
        opacity: 0.5,
      },
    },
    xaxis: {
      categories: ["DE", "TRI", "LTC"],
      labels: {
        style: {
          fontFamily: "Montserrat",
          fontSize: "12px",
          fontWeight: "bold",
        },
      },
    },
    yaxis: {
      show: false,
      beginAtZero: true,
      labels: {
        style: {
          fontFamily: "Montserrat",
        },
      },
    },
    legend: {
      position: "top",
      fontFamily: "Montserrat",
      fontSize: "12px",
      fontWeight: "bold",
    },
    tooltip: {
      enabled: true,
      style: {
        fontFamily: "Montserrat",
      },
    },
    colors: ["#FA6209", "#d32f2f", "#00c1d4"],
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 250,
          },
          dataLabels: {
            style: {
              fontSize: "9px",
            },
          },
        },
      },
    ],
  };

  const handleOnClick = () => {
    navigate("/trainer-utilization");
  };

  return (
    <Card
      sx={{
        paddingTop: "4px",
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
        boxShadow: 6,
        borderRadius: "12px",
        height: "auto",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
      }}
      onClick={handleOnClick}
    >
      <Box sx={{ textAlign: "center", mb: 0.5 }}>
        <Typography
          variant="h7"
          sx={{
            fontWeight: "bold",
            color: "#333",
            fontFamily: "Montserrat",
            fontSize: { xs: "16px", sm: "18px" },
          }}
        >
          Trainer Utilization
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            gap: 14,
            mt: 0.3,
            flexWrap: "wrap",
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Montserrat",
              fontWeight: "bold",
              color: "#f54260",
              fontSize: "12px",
            }}
          >
            DE: {totalData.DE.toFixed(1)}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Montserrat",
              fontWeight: "bold",
              color: "#f54260",
              fontSize: "12px",
            }}
          >
            TRI: {totalData.TRI.toFixed(1)}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Montserrat",
              fontWeight: "bold",
              color: "#f54260",
              fontSize: "12px",
            }}
          >
            LTC: {totalData.LTC.toFixed(1)}
          </Typography>
        </Box>
      </Box>
      {status === "loading" ? (
        <CircularProgress
          size={35}
          thickness={5}
          sx={{ display: "block", margin: "15px auto", color: "#ff6423" }}
        />
      ) : filterData.length === 0 ? (
        <Typography
          variant="body1"
          sx={{
            textAlign: "center",
            fontFamily: "Montserrat",
            fontSize: "14px",
          }}
        >
          No data available for the current month
        </Typography>
      ) : (
        <Box sx={{ height: { xs: 180, sm: 180, md: 200 } }}>
          {/* FIXED: Changed height from 220 to 200 to match ProductivityChart for alignment on Mac */}
          <Chart
            options={options}
            series={chartData.series}
            type="bar"
            height="100%"
          />
        </Box>
      )}
    </Card>
  );
};

export default TrainerUtilizationChart;
