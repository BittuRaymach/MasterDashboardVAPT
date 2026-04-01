import { useEffect, useState } from "react";
import { Card, Typography, Grid, Paper, Box } from "@mui/material";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  LineController, // Added LineController
  Legend,
  Tooltip,
} from "chart.js";
import { Chart } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  LineController, // Added LineController
  Legend,
  Tooltip,
  ChartDataLabels
);

const PlannedVsActualProductivity = ({
  planningFilteredData,
  actualFilteredData,
  filteredDataWithoutMonth,
}) => {
  const [summaryCounts, setSummaryCounts] = useState({});
  const [selectedTrainer, setSelectedTrainer] = useState("ALL");

  // Update summary counts based on filtered data
  const updateSummaryCounts = (plannedData, actualData) => {
    // Filter data based on TrainerType for Planned data
    const dePlannedData = plannedData.filter(
      (item) => item.TrainerType === "DE"
    );
    const ltcPlannedData = plannedData.filter(
      (item) => item.TrainerType === "LTC"
    );
    const triPlannedData = plannedData.filter(
      (item) => item.TrainerType === "TRI"
    );

    // Filter data based on TrainerType for Actual data
    const deActualData = actualData.filter((item) => item.TrainerType === "DE");
    const ltcActualData = actualData.filter(
      (item) => item.TrainerType === "LTC"
    );
    const triActualData = actualData.filter(
      (item) => item.TrainerType === "TRI"
    );

    // Calculate total and average for DE simCount
    const DeSimValues = dePlannedData
      .filter((item) => item.SIMHours > 0)
      .map((item) => parseFloat(item.SIMHours));
    const avgDeSimCount =
      DeSimValues.length > 0
        ? (
            DeSimValues.reduce((sum, val) => sum + val, 0) / DeSimValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for fltCount
    const DeFltValues = dePlannedData
      .filter((item) => item.FLTHours > 0)
      .map((item) => parseFloat(item.FLTHours));
    const avgDeFltCount =
      DeFltValues.length > 0
        ? (
            DeFltValues.reduce((sum, val) => sum + val, 0) / DeFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for NonfltCount
    const DeNonFltValues = dePlannedData
      .filter((item) => item.TotalNonTrg > 0)
      .map((item) => parseFloat(item.TotalNonTrg));
    const avgDeNonFltCount =
      DeNonFltValues.length > 0
        ? (
            DeNonFltValues.reduce((sum, val) => sum + val, 0) /
            DeNonFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for simFltCount
    const DeSimFltValues = dePlannedData
      .filter((item) => item.TotalHours > 0)
      .map((item) => parseFloat(item.TotalHours));
    const avgDeSimFltCount =
      DeSimFltValues.length > 0
        ? (
            DeSimFltValues.reduce((sum, val) => sum + val, 0) /
            DeSimFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for LTC simCount
    const LtcSimValues = ltcPlannedData
      .filter((item) => item.SIMHours > 0)
      .map((item) => parseFloat(item.SIMHours));
    const avgLtcSimCount =
      LtcSimValues.length > 0
        ? (
            LtcSimValues.reduce((sum, val) => sum + val, 0) /
            LtcSimValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for fltCount
    const LtcFltValues = ltcPlannedData
      .filter((item) => item.FLTHours > 0)
      .map((item) => parseFloat(item.FLTHours));
    const avgLtcFltCount =
      LtcFltValues.length > 0
        ? (
            LtcFltValues.reduce((sum, val) => sum + val, 0) /
            LtcFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for NonfltCount
    const LtcNonFltValues = ltcPlannedData
      .filter((item) => item.TotalNonTrg > 0)
      .map((item) => parseFloat(item.TotalNonTrg));
    const avgLtcNonFltCount =
      LtcNonFltValues.length > 0
        ? (
            LtcNonFltValues.reduce((sum, val) => sum + val, 0) /
            LtcNonFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for simFltCount
    const LtcSimFltValues = ltcPlannedData
      .filter((item) => item.TotalHours > 0)
      .map((item) => parseFloat(item.TotalHours));
    const avgLtcSimFltCount =
      LtcSimFltValues.length > 0
        ? (
            LtcSimFltValues.reduce((sum, val) => sum + val, 0) /
            LtcSimFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for TRI simCount
    const TriSimValues = triPlannedData
      .filter((item) => item.SIMHours > 0)
      .map((item) => parseFloat(item.SIMHours));
    const avgTriSimCount =
      TriSimValues.length > 0
        ? (
            TriSimValues.reduce((sum, val) => sum + val, 0) /
            TriSimValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for fltCount
    const TriFltValues = triPlannedData
      .filter((item) => item.FLTHours > 0)
      .map((item) => parseFloat(item.FLTHours));
    const avgTriFltCount =
      TriFltValues.length > 0
        ? (
            TriFltValues.reduce((sum, val) => sum + val, 0) /
            TriFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for NonfltCount
    const TriNonFltValues = triPlannedData
      .filter((item) => item.TotalNonTrg > 0)
      .map((item) => parseFloat(item.TotalNonTrg));
    const avgTriNonFltCount =
      TriNonFltValues.length > 0
        ? (
            TriNonFltValues.reduce((sum, val) => sum + val, 0) /
            TriNonFltValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for simFltCount
    const TriSimFltValues = triPlannedData
      .filter((item) => item.TotalHours > 0)
      .map((item) => parseFloat(item.TotalHours));
    const avgTriSimFltCount =
      TriSimFltValues.length > 0
        ? (
            TriSimFltValues.reduce((sum, val) => sum + val, 0) /
            TriSimFltValues.length
          ).toFixed(2)
        : 0;

    // Actual data calculations
    // Calculate total and average for DE simCount
    const DeSimActualValues = deActualData
      .filter((item) => item.SIMHours > 0)
      .map((item) => parseFloat(item.SIMHours));
    const avgDeSimActualCount =
      DeSimActualValues.length > 0
        ? (
            DeSimActualValues.reduce((sum, val) => sum + val, 0) /
            DeSimActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for fltCount
    const DeFltActualValues = deActualData
      .filter((item) => item.FLTHours > 0)
      .map((item) => parseFloat(item.FLTHours));
    const avgDeFltActualCount =
      DeFltActualValues.length > 0
        ? (
            DeFltActualValues.reduce((sum, val) => sum + val, 0) /
            DeFltActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for NonfltCount
    const DeNonFltActualValues = deActualData
      .filter((item) => item.TotalNonTrg > 0)
      .map((item) => parseFloat(item.TotalNonTrg));
    const avgDeNonFltActualCount =
      DeNonFltActualValues.length > 0
        ? (
            DeNonFltActualValues.reduce((sum, val) => sum + val, 0) /
            DeNonFltActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for simFltCount
    const DeSimFltActualValues = deActualData
      .filter((item) => item.TotalHours > 0)
      .map((item) => parseFloat(item.TotalHours));
    const avgDeSimFltActualCount =
      DeSimFltActualValues.length > 0
        ? (
            DeSimFltActualValues.reduce((sum, val) => sum + val, 0) /
            DeSimFltActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for LTC simCount
    const LtcSimActualValues = ltcActualData
      .filter((item) => item.SIMHours > 0)
      .map((item) => parseFloat(item.SIMHours));
    const avgLtcSimActualCount =
      LtcSimActualValues.length > 0
        ? (
            LtcSimActualValues.reduce((sum, val) => sum + val, 0) /
            LtcSimActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for fltCount
    const LtcFltActualValues = ltcActualData
      .filter((item) => item.FLTHours > 0)
      .map((item) => parseFloat(item.FLTHours));
    const avgLtcFltActualCount =
      LtcFltActualValues.length > 0
        ? (
            LtcFltActualValues.reduce((sum, val) => sum + val, 0) /
            LtcFltActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for NonfltCount
    const LtcNonFltActualValues = ltcActualData
      .filter((item) => item.TotalNonTrg > 0)
      .map((item) => parseFloat(item.TotalNonTrg));
    const avgLtcNonFltActualCount =
      LtcNonFltActualValues.length > 0
        ? (
            LtcNonFltActualValues.reduce((sum, val) => sum + val, 0) /
            LtcNonFltActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for simFltCount
    const LtcSimFltActualValues = ltcActualData
      .filter((item) => item.TotalHours > 0)
      .map((item) => parseFloat(item.TotalHours));
    const avgLtcSimFltActualCount =
      LtcSimFltActualValues.length > 0
        ? (
            LtcSimFltActualValues.reduce((sum, val) => sum + val, 0) /
            LtcSimFltActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for TRI simCount
    const TriSimActualValues = triActualData
      .filter((item) => item.SIMHours > 0)
      .map((item) => parseFloat(item.SIMHours));
    const avgTriSimActualCount =
      TriSimActualValues.length > 0
        ? (
            TriSimActualValues.reduce((sum, val) => sum + val, 0) /
            TriSimActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for fltCount
    const TriFltActualValues = triActualData
      .filter((item) => item.FLTHours > 0)
      .map((item) => parseFloat(item.FLTHours));
    const avgTriFltActualCount =
      TriFltActualValues.length > 0
        ? (
            TriFltActualValues.reduce((sum, val) => sum + val, 0) /
            TriFltActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for NonfltCount
    const TriNonFltActualValues = triActualData
      .filter((item) => item.TotalNonTrg > 0)
      .map((item) => parseFloat(item.TotalNonTrg));
    const avgTriNonFltActualCount =
      TriNonFltActualValues.length > 0
        ? (
            TriNonFltActualValues.reduce((sum, val) => sum + val, 0) /
            TriNonFltActualValues.length
          ).toFixed(2)
        : 0;

    // Calculate total and average for simFltCount
    const TriSimFltActualValues = triActualData
      .filter((item) => item.TotalHours > 0)
      .map((item) => parseFloat(item.TotalHours));
    const avgTriSimFltActualCount =
      TriSimFltActualValues.length > 0
        ? (
            TriSimFltActualValues.reduce((sum, val) => sum + val, 0) /
            TriSimFltActualValues.length
          ).toFixed(2)
        : 0;

    // Set summary counts difference
    // Calculate variances with sign formatting
    const formatVariance = (planned, actual) => {
      const diff = Math.abs(parseFloat(planned) - parseFloat(actual)).toFixed(
        2
      );
      if (parseFloat(actual) > parseFloat(planned)) {
        return `+${diff}`;
      } else if (parseFloat(actual) < parseFloat(planned)) {
        return `-${diff}`;
      } else {
        return diff;
      }
    };

    const varianceDeSimCount = formatVariance(
      avgDeSimCount,
      avgDeSimActualCount
    );
    const varianceDeFltCount = formatVariance(
      parseFloat(avgDeFltCount) + parseFloat(avgDeNonFltCount),
      parseFloat(avgDeFltActualCount) + parseFloat(avgDeNonFltActualCount)
    );
    const varianceDeSimFltCount = formatVariance(
      avgDeSimFltCount,
      avgDeSimFltActualCount
    );
    const varianceTriSimCount = formatVariance(
      avgTriSimCount,
      avgTriSimActualCount
    );
    const varianceTriFltCount = formatVariance(
      parseFloat(avgTriFltCount) + parseFloat(avgTriNonFltCount),
      parseFloat(avgTriFltActualCount) + parseFloat(avgTriNonFltActualCount)
    );
    const varianceTriSimFltCount = formatVariance(
      avgTriSimFltCount,
      avgTriSimFltActualCount
    );
    const varianceLtcSimCount = formatVariance(
      avgLtcSimCount,
      avgLtcSimActualCount
    );
    const varianceLtcFltCount = formatVariance(
      parseFloat(avgLtcFltCount) + parseFloat(avgLtcNonFltCount),
      parseFloat(avgLtcFltActualCount) + parseFloat(avgLtcNonFltActualCount)
    );
    const varianceLtcSimFltCount = formatVariance(
      avgLtcSimFltCount,
      avgLtcSimFltActualCount
    );
    setSummaryCounts({
      varianceDeSim: varianceDeSimCount,
      varianceDeFlt: varianceDeFltCount,
      varianceDeSimFlt: varianceDeSimFltCount,
      varianceTriSim: varianceTriSimCount,
      varianceTriFlt: varianceTriFltCount,
      varianceTriSimFlt: varianceTriSimFltCount,
      varianceLtcSim: varianceLtcSimCount,
      varianceLtcFlt: varianceLtcFltCount,
      varianceLtcSimFlt: varianceLtcSimFltCount,
    });
  };

  // Determine selectedTrainer based on planningFilteredData
  useEffect(() => {
    updateSummaryCounts(planningFilteredData, actualFilteredData);

    // Extract unique TrainerType values
    const trainerTypes = [
      ...new Set(planningFilteredData.map((item) => item.TrainerType)),
    ].sort();

    // Set selectedTrainer based on TrainerType values
    if (trainerTypes.length === 0) {
      setSelectedTrainer("ALL");
    } else if (
      trainerTypes.length === 3 &&
      trainerTypes.includes("DE") &&
      trainerTypes.includes("TRI") &&
      trainerTypes.includes("LTC")
    ) {
      setSelectedTrainer("ALL");
    } else if (trainerTypes.length === 1) {
      setSelectedTrainer(trainerTypes[0]);
    } else {
      setSelectedTrainer(trainerTypes.join(", "));
    }
  }, [planningFilteredData, actualFilteredData]);

  // Extract unique sorted months (always 25th of each month)
  const getUniqueMonthsSorted = (data) => {
    const monthsSet = new Set(
      data.map((item) => {
        const date = new Date(item.Month);
        const normalized = new Date(date.getFullYear(), date.getMonth(), 25);
        return normalized.toISOString(); // Ensure proper uniqueness
      })
    );
    const sorted = [...monthsSet]
      .map((str) => new Date(str))
      .sort((a, b) => a - b);
    return sorted.map((date) =>
      date.toLocaleDateString("en-US", { month: "short", year: "2-digit" })
    );
  };

  // Calculate average TotalHours per month for a given DataType (A or P)
  const calculateMonthlyAverage = (data, dataType, allMonths) => {
    // Filter records based on the provided DataType
    const filteredData = data.filter((item) => item.DataType === dataType);

    // Group TotalHours by month (after adjusting the date) but include only non-zero values
    const grouped = {};
    filteredData.forEach((item) => {
      const date = new Date(item.Month);
      const adjustedDate = new Date(date.getFullYear(), date.getMonth(), 25);
      const monthKey = adjustedDate.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });
      if (!grouped[monthKey]) grouped[monthKey] = [];

      // Convert TotalHours to a number and push it only if it exceeds zero
      const totalHours = parseFloat(item.TotalHours);
      if (totalHours > 0) {
        grouped[monthKey].push(totalHours);
      }
    });

    // Map over all months and calculate the average for each
    const monthlyAverages = allMonths.map((month) => {
      const hours = grouped[month] || [];
      const avg =
        hours.length > 0 ? hours.reduce((a, b) => a + b, 0) / hours.length : 0;
      return { month, avgHours: avg.toFixed(2) };
    });

    return monthlyAverages;
  };

  // Assuming `filteredDataWithoutMonth` is your input data array:
  const allMonths = getUniqueMonthsSorted(filteredDataWithoutMonth);
  const actualMonthlyAverages = calculateMonthlyAverage(
    filteredDataWithoutMonth,
    "A",
    allMonths
  );
  const planningMonthlyAverages = calculateMonthlyAverage(
    filteredDataWithoutMonth,
    "P",
    allMonths
  );
  const labels = allMonths;

  const barData = {
    labels,
    datasets: [
      {
        type: "bar",
        label: "Planned",
        data: planningMonthlyAverages.map((item) => parseFloat(item.avgHours)),
        backgroundColor: "#e25707ff",
        barThickness: 50,
        order: 1,
        datalabels: {
          display: true,
          anchor: "center",
          align: "center",
          color: "#002633",
          font: {
            family: "Montserrat",
            size: 14,
            weight: "bold",
          },
          formatter: (value) => `${value}`,
        },
        borderRadius: 8,
      },
      {
        type: "bar",
        label: "Actual",
        data: actualMonthlyAverages.map((item) => parseFloat(item.avgHours)),
        backgroundColor: "#00c1d4cc",
        barThickness: 50,
        order: 1,
        datalabels: {
          display: true,
          anchor: "center",
          align: "center",
          color: "#002633",
          font: {
            family: "Montserrat",
            size: 14,
            weight: "bold",
          },
          formatter: (value) => `${value}`,
        },
        borderRadius: 8,
      },
      {
        type: "line",
        label: "Planned",
        data: planningMonthlyAverages.map((item) => parseFloat(item.avgHours)),
        borderColor: "#e25707ff",
        borderWidth: 2,
        pointRadius: 5,
        pointBackgroundColor: "#e25707ff",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        tension: 0.4,
        fill: false,
        yAxisID: "y",
        order: 0, // Ensure line is above bars
        datalabels: {
          display: false,
          anchor: "end",
          align: "bottom",
          formatter: (value) => `${value}`,
          font: {
            weight: "bold",
          },
          color: "#000",
        },
      },
      {
        type: "line",
        label: "Actual",
        data: actualMonthlyAverages.map((item) => parseFloat(item.avgHours)),
        borderColor: "#00C1D4",
        borderWidth: 2,
        pointRadius: 6,
        pointBackgroundColor: "#00C1D4",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        tension: 0.4,
        fill: false,
        yAxisID: "y",
        order: 0, // Ensure line is above bars
        datalabels: {
          display: false,
          anchor: "end",
          align: "top",
          formatter: (value) => `${value}`,
          font: {
            weight: "bold",
          },
          color: "#000",
          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
        },
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        labels: {
          boxWidth: 20,
          padding: 20,
          filter: (legendItem, chartData) => {
            const dataset = chartData.datasets[legendItem.datasetIndex];
            return dataset.type === "bar";
          },
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${context.raw}`;
          },
        },
      },
      datalabels: {
        display: true,
        color: "#333",
        anchor: "end",
        align: "top",
        font: {
          weight: "bold",
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          // callback: (value) => value,
        },
        grid: {
          drawTicks: false,
        },
      },
      x: {
        grid: {
          drawTicks: false,
        },
        ticks: {
          font: {
            family: "Montserrat",
            size: 18,
            weight: "bold",
          },
          color: "#97071d",
        },
      },
    },
  };

  const renderVarianceCard = (title, trainerType, color) => {
    const simHours =
      trainerType === "DE"
        ? summaryCounts.varianceDeSim
        : trainerType === "TRI"
        ? summaryCounts.varianceTriSim
        : summaryCounts.varianceLtcSim;
    const fltHours =
      trainerType === "DE"
        ? summaryCounts.varianceDeFlt
        : trainerType === "TRI"
        ? summaryCounts.varianceTriFlt
        : summaryCounts.varianceLtcFlt;
    const totalHours =
      trainerType === "DE"
        ? summaryCounts.varianceDeSimFlt
        : trainerType === "TRI"
        ? summaryCounts.varianceTriSimFlt
        : summaryCounts.varianceLtcSimFlt;

    return (
      <Paper
        elevation={1}
        sx={{ p: 2, backgroundColor: color, borderRadius: 2 }}
      >
        <Typography
          fontWeight="bold"
          fontSize={16}
          textAlign="center"
          sx={{
            fontFamily: "Montserrat",
            color: "#c71b27ff",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
          }}
        >
          {title}
        </Typography>
        <Typography
          fontWeight="medium"
          fontSize={14}
          textAlign="center"
          sx={{
            fontFamily: "Montserrat",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
          }}
        >
          Planned Vs Actual Hours
        </Typography>
        <Grid container spacing={1} mt={1}>
          <Grid size={{ xs: 4 }}>
            <Paper variant="outlined" sx={{ p: 1, textAlign: "center" }}>
              <Typography
                variant="body2"
                fontWeight="bold"
                sx={{
                  fontFamily: "Montserrat",
                  color: "#c71b27ff",
                  textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
                }}
              >
                SIM
              </Typography>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                sx={{
                  fontFamily: "Montserrat",
                  color: "#002633",
                  textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                }}
              >
                {simHours ? `${simHours}` : "0"}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 4 }}>
            <Paper variant="outlined" sx={{ p: 1, textAlign: "center" }}>
              <Typography
                variant="body2"
                fontWeight="bold"
                sx={{
                  fontFamily: "Montserrat",
                  color: "#c71b27ff",
                  textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
                }}
              >
                FLT
              </Typography>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                sx={{
                  fontFamily: "Montserrat",
                  color: "#002633",
                  textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                }}
              >
                {fltHours ? `${fltHours}` : "0"}
              </Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 4 }}>
            <Paper variant="outlined" sx={{ p: 1, textAlign: "center" }}>
              <Typography
                variant="body2"
                fontWeight="bold"
                sx={{
                  fontFamily: "Montserrat",
                  color: "#c71b27ff",
                  textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
                }}
              >
                Total
              </Typography>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                sx={{
                  fontFamily: "Montserrat",
                  color: "#002633",
                  textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
                }}
              >
                {totalHours ? `${totalHours}` : "0"}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Paper>
    );
  };

  return (
    <Card
      elevation={3}
      sx={{
        borderRadius: 3,
        p: 3,
        background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
      }}
    >
      <Grid container spacing={2} mb={1}>
        {/* Render DE card */}
        {(selectedTrainer === "ALL" ||
          selectedTrainer === "DE, TRI, LTC" ||
          selectedTrainer.includes("DE")) && (
          <Grid size={{ xs: 12, sm: 4 }}>
            {renderVarianceCard("Variance (DE)", "DE", "#F3E5F5")}
          </Grid>
        )}
        {/* Render TRI card */}
        {(selectedTrainer === "ALL" ||
          selectedTrainer === "DE, TRI, LTC" ||
          selectedTrainer.includes("TRI")) && (
          <Grid size={{ xs: 12, sm: 4 }}>
            {renderVarianceCard("Variance (TRI)", "TRI", "#E3F2FD")}
          </Grid>
        )}
        {/* Render LTC card */}
        {(selectedTrainer === "ALL" ||
          selectedTrainer === "DE, TRI, LTC" ||
          selectedTrainer.includes("LTC")) && (
          <Grid size={{ xs: 12, sm: 4 }}>
            {renderVarianceCard("Variance (LTC)", "LTC", "#FFEBEE")}
          </Grid>
        )}
      </Grid>
      <Box alignItems="center" marginTop={2}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: "bold",
            color: "#c71b27ff",
            marginRight: 2,
            fontFamily: "Montserrat",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
            textAlign: "center",
          }}
        >
          Planned Vs Actual Productivity
        </Typography>
        <Box
          sx={{
            textAlign: "center",
            flexGrow: 1,
            height: 3,
            marginLeft: 70,
            marginRight: 70,
            borderRadius: 2,
            background: "#c71b27ff",
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
          }}
        />
      </Box>
      <Box sx={{ width: "100%", height: "348px" }}>
        <Chart
          type="bar"
          data={barData}
          options={options}
          // plugins={[ChartDataLabels]}
          height="100%"
          width="100%"
        />
      </Box>
    </Card>
  );
};

export default PlannedVsActualProductivity;