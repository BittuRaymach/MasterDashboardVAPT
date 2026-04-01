import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  LineController, // Added LineController
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import annotationPlugin from "chartjs-plugin-annotation";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { useMemo } from "react";
import { Grid, Paper, Typography } from "@mui/material";
import AirplaneLoader from "../Loader/AirplaneLoader";

// Register all necessary components, including LineController
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  LineController, // Added LineController
  Tooltip,
  Legend,
  ChartDataLabels,
  annotationPlugin,
);

const FairnessCharts = ({ fairnessData, crewListFilteredData, loading }) => {
  // Process monthly chart data
  const chartData = useMemo(() => {
    if (
      !fairnessData ||
      !Array.isArray(fairnessData) ||
      fairnessData.length === 0
    )
      return { labels: [], datasets: [] };

    const monthlyData = fairnessData.reduce((acc, curr) => {
      if (!curr || !curr.MonthYear) return acc;

      const month = curr.MonthYear;
      if (!acc[month]) {
        acc[month] = {
          AboveCount: 0,
          BelowCount: 0,
          FairCount: 0,
          TotalCrew: 0,
          totalActiveHours: 0,
          activeHourCount: 0,
          averageActiveHours: 0,
        };
      }
      acc[month].AboveCount += curr.AboveCount || 0;
      acc[month].BelowCount += curr.BelowCount || 0;
      acc[month].FairCount += curr.FairCount || 0;
      acc[month].TotalCrew += curr.TotalCrew || 0;
      if (curr.ActiveHours > 0) {
        acc[month].totalActiveHours += curr.ActiveHours;
        acc[month].activeHourCount += 1;
      }
      return acc;
    }, {});

    const sortedMonths = Object.keys(monthlyData).sort();
    if (sortedMonths.length === 0) return { labels: [], datasets: [] };

    const averageActiveHoursobj = {};
    sortedMonths.forEach((month) => {
      const { totalActiveHours, activeHourCount } = monthlyData[month];
      averageActiveHoursobj[month] =
        activeHourCount > 0
          ? (totalActiveHours / activeHourCount).toFixed(1)
          : "0.0";
    });

    const averageActiveHoursArray = sortedMonths.map((month) =>
      parseFloat(averageActiveHoursobj[month] || 0),
    );

    return {
      labels: sortedMonths,
      datasets: [
        {
          label: "Below Range",
          data: sortedMonths.map((month) => {
            const total = monthlyData[month].TotalCrew;
            return total > 0
              ? ((monthlyData[month].BelowCount / total) * 100).toFixed(1)
              : 0;
          }),
          backgroundColor: "#FA6209",
          stack: "stack1",
          order: 1,
        },
        {
          label: "Fair Range",
          data: sortedMonths.map((month) => {
            const total = monthlyData[month].TotalCrew;
            return total > 0
              ? ((monthlyData[month].FairCount / total) * 100).toFixed(1)
              : 0;
          }),
          backgroundColor: "#005FAA",
          stack: "stack1",
          order: 1,
          datalabels: {
            anchor: "start", // Show label at the bottom of the bar
            align: "end",
            offset: 10, // moves label by 10px (positive = away from bar, negative = inside bar)
            clamp: true,
          },
        },
        {
          label: "Above Range",
          data: sortedMonths.map((month) => {
            const total = monthlyData[month].TotalCrew;
            return total > 0
              ? ((monthlyData[month].AboveCount / total) * 100).toFixed(1)
              : 0;
          }),
          backgroundColor: "#00c1d4",
          stack: "stack1",
          order: 1,
        },
        {
          label: "Average Active Hours",
          type: "line",
          data: averageActiveHoursArray,
          borderColor: "#D32F20",
          borderWidth: 3,
          pointRadius: 17,
          tension: 0.3,
          yAxisID: "y",
          order: 0, // Ensure line is rendered above bars
        },
      ],
    };
  }, [fairnessData]);

  // Target vs YTD data
  const targetData = useMemo(() => {
    if (
      !fairnessData ||
      !Array.isArray(fairnessData) ||
      fairnessData.length === 0
    )
      return { labels: [], datasets: [] };

    const totals = fairnessData.reduce(
      (acc, curr) => {
        if (!curr) return acc;
        acc.AboveCount += curr.AboveCount || 0;
        acc.BelowCount += curr.BelowCount || 0;
        acc.FairCount += curr.FairCount || 0;
        acc.TotalCrew += curr.TotalCrew || 0;
        acc.totalActiveHours += curr.ActiveHours || 0;
        acc.activeHourCount += curr.ActiveHours > 0 ? 1 : 0;
        return acc;
      },
      {
        AboveCount: 0,
        BelowCount: 0,
        FairCount: 0,
        TotalCrew: 0,
        totalActiveHours: 0,
        activeHourCount: 0,
      },
    );

    if (totals.TotalCrew === 0) return { labels: [], datasets: [] };

    const ytdAvgHours =
      totals.activeHourCount > 0
        ? (totals.totalActiveHours / totals.activeHourCount).toFixed(1)
        : 0;

    return {
      labels: ["Target", "YTD"],
      datasets: [
        {
          label: "Below Range",
          data: [10, ((totals.BelowCount / totals.TotalCrew) * 100).toFixed(1)],
          backgroundColor: "#FA6209",
          stack: "stack1",
          order: 1,
        },
        {
          label: "Fair Range",
          data: [75, ((totals.FairCount / totals.TotalCrew) * 100).toFixed(1)],
          backgroundColor: "#005FAA",
          stack: "stack1",
          order: 1,
        },
        {
          label: "Above Range",
          data: [15, ((totals.AboveCount / totals.TotalCrew) * 100).toFixed(1)],
          backgroundColor: "#00c1d4",
          stack: "stack1",
          order: 1,
        },
        {
          type: "line",
          label: "Average Hours",
          data: [85, ytdAvgHours],
          borderColor: "#D32F20",
          borderDash: [12, 5],
          borderWidth: 4,
          pointRadius: 17,
          tension: 0.8,
          yAxisID: "y",
          order: 0, // Ensure line is rendered above bars
        },
      ],
    };
  }, [fairnessData]);

  // Funnel chart data
  const funnelData = useMemo(() => {
    if (
      !Array.isArray(crewListFilteredData) ||
      crewListFilteredData.length === 0
    ) {
      return { labels: [], datasets: [] };
    }

    const totals = crewListFilteredData.reduce(
      (acc, curr) => {
        if (!curr) return acc;

        // choose the correct source for "actual hours"
        const raw = curr.Actualized_Total;
        const actualHours = Number.parseFloat(String(raw).trim());
        const safeHours = Number.isFinite(actualHours) ? actualHours : 0;

        // Debug
        // console.log("raw:", raw, "parsed:", actualHours, "safeHours:", safeHours);

        if (safeHours <= 20) acc.range0to20++;
        else if (safeHours <= 40) acc.range20to40++;
        else if (safeHours <= 70) acc.range40to70++;
        else if (safeHours <= 100) acc.range70to100++;
        else acc.range100plus++;

        acc.totalCrew++;
        return acc;
      },
      {
        range0to20: 0,
        range20to40: 0,
        range40to70: 0,
        range70to100: 0,
        range100plus: 0,
        totalCrew: 0,
      },
    );

    if (totals.totalCrew === 0) return { labels: [], datasets: [] };

    // Keep numeric values for chart; format in tooltips/labels instead of toFixed
    const pct = (n) => (n / totals.totalCrew) * 100;

    return {
      labels: ["Fairness Distribution"],
      datasets: [
        {
          label: "0–20 hrs",
          data: [pct(totals.range0to20)],
          backgroundColor: "#00BCD4",
        },
        {
          label: "20–40 hrs",
          data: [pct(totals.range20to40)],
          backgroundColor: "#FF9800",
        },
        {
          label: "40–70 hrs",
          data: [pct(totals.range40to70)],
          backgroundColor: "#FFEB3B",
        },
        {
          label: "70–100 hrs",
          data: [pct(totals.range70to100)],
          backgroundColor: "#FF4081",
        },
        {
          label: "100+ hrs",
          data: [pct(totals.range100plus)],
          backgroundColor: "#8BC34A",
        },
      ],
    };
  }, [crewListFilteredData]);

  // temporary debug totals calculation outside of useMemo for easier logging
  // const totals = crewListFilteredData?.reduce((acc, curr, idx) => {
  //   if (!curr) return acc;

  //   const raw = curr.Actualized_Total;
  //   const parsed = Number.parseFloat(raw);
  //   const hours = parsed ? parsed : 0;

  //   let bucket = "";
  //   if (hours <= 20) { acc.range0to20++; bucket = "0–20"; }
  //   else if (hours <= 40) { acc.range20to40++; bucket = "20–40"; }
  //   else if (hours <= 70) { acc.range40to70++; bucket = "40–70"; }
  //   else if (hours <= 100) { acc.range70to100++; bucket = "70–100"; }
  //   else { acc.range100plus++; bucket = "100+"; }

  //   acc.totalCrew++;

  //   // 👇 Per-item debug log
  //   console.log(
  //     `[${idx + 1}/${crewListFilteredData.length}] hours=${hours} ➜ bucket=${bucket}`,
  //     {
  //       "0–20": acc.range0to20,
  //       "20–40": acc.range20to40,
  //       "40–70": acc.range40to70,
  //       "70–100": acc.range70to100,
  //       "100+": acc.range100plus,
  //       total: acc.totalCrew,
  //     }
  //   );

  //   return acc;
  // }, {
  //   range0to20: 0,
  //   range20to40: 0,
  //   range40to70: 0,
  //   range70to100: 0,
  //   range100plus: 0,
  //   totalCrew: 0,
  // });

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
      datalabels: {
        formatter: (value) => `${value}%`,
        color: "#000",
        font: {
          weight: "bold",
        },
      },
    },
  };

  const monthlyChartOptions = {
    ...commonOptions,
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
        beginAtZero: true,
        max: 100,
        title: {
          display: false,
          text: "Percentage",
        },
      },
      // y1: {
      //   position: "right",
      //   beginAtZero: true,
      //   title: {
      //     display: true,
      //     text: "Active Hours"
      //   },
      //   grid: {
      //     drawOnChartArea: false // Prevent grid lines from overlapping
      //   }
      // }
    },
    plugins: {
      ...commonOptions.plugins,
      datalabels: {
        formatter: (value, context) => {
          if (context.dataset.type === "line") {
            return value;
          }
          return `${value}%`;
        },
        color: "#f5f5f5",
        font: {
          weight: "bold",
          family: "Montserrat",
          size: 14,
        },
      },
      annotation: {
        annotations: {
          belowTarget: {
            type: "line",
            yMin: 10,
            yMax: 10,
            borderColor: "#D32F2F",
            borderWidth: 2,
            borderDash: [15, 5],
            label: {
              display: true,
              content: ["10%", "Below Target"],
              position: "end",
              backgroundColor: "#fff",
              color: "#D32F2F",
              font: {
                family: "Montserrat",
              },
            },
          },
          aboveTarget: {
            type: "line",
            yMin: 85,
            yMax: 85,
            borderColor: "#D32F2F",
            borderWidth: 2,
            borderDash: [15, 5],
            label: {
              display: true,
              content: ["85%", "Above Target"],
              position: "end",
              backgroundColor: "#fff",
              color: "#D32F2F",
              font: {
                family: "Montserrat",
              },
            },
          },
        },
      },
    },
    elements: {
      line: {
        tension: 0.4,
        borderWidth: 3,
      },
      point: {
        radius: 4,
        hoverRadius: 6,
      },
    },
  };

  const targetChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        stacked: true,
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        max: 100,
        grid: {
          color: "#E5E5E5",
          drawBorder: false,
        },
        ticks: {
          stepSize: 5,
        },
      },
      // y1: {
      //   position: "right",
      //   beginAtZero: true,
      //   title: {
      //     display: true,
      //     text: "Active Hours"
      //   },
      //   grid: {
      //     drawOnChartArea: false // Prevent grid lines from overlapping
      //   }
      // }
    },
    plugins: {
      legend: {
        display: false,
      },
      datalabels: {
        display: true,
        anchor: "center",
        align: "center",
        formatter: (value, context) => {
          if (context.dataset.type === "line") {
            return value;
          }
          return `${value}%`;
        },
        color: "#fff",
        font: {
          weight: "bold",
          family: "Montserrat",
          size: 14,
        },
      },
      annotation: {
        annotations: {
          line1: {
            type: "line",
            yMin: 10,
            yMax: 10,
            borderColor: "#D32F2F",
            borderWidth: 2,
            borderDash: [15, 5],
          },
          line2: {
            type: "line",
            yMin: 85,
            yMax: 85,
            borderColor: "#D32F2F",
            borderWidth: 2,
            borderDash: [15, 5],
          },
        },
      },
    },
  };

  const funnelChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      datalabels: {
        formatter: (v) => `${v.toFixed(1)}%`,
        color: "#000",
        font: {
          weight: "bold",
          family: "Montserrat",
          size: 12,
        },
      },
    },
    indexAxis: "y",
    scales: {
      x: {
        stacked: true,
        max: 100,
      },
      y: {
        stacked: true,
        display: false,
      },
    },
  };

  if (loading) {
    return (
      <Grid container spacing={2} sx={{ mb: 6 }}>
        <Grid size={{ xs: 12, md: 2 }}>
          <Paper
            sx={{
              p: 3,
              height: "100%",
              background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            }}
          >
            <AirplaneLoader message="" />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper
            sx={{
              p: 3,
              height: "100%",
              background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            }}
          >
            <AirplaneLoader message="" />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Paper
            sx={{
              p: 3,
              height: "100%",
              background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            }}
          >
            <AirplaneLoader message="" />
          </Paper>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={2} sx={{ mb: 6, pb: 4 }}>
      <Grid size={{ xs: 12, md: 2 }}>
        <Paper
          sx={{
            p: 3,
            height: "100%",
            borderRadius: "8px",
            boxShadow: 3,
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            border: "1px solid rgba(226, 0, 26, 0.62)",
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, fontFamily: "Montserrat" }}>
            Target vs YTD
          </Typography>
          <div style={{ height: 500 }}>
            <Bar data={targetData} options={targetChartOptions} />
          </div>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, md: 7 }}>
        <Paper
          sx={{
            p: 3,
            height: "100%",
            borderRadius: "8px",
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            border: "1px solid rgba(226, 0, 26, 0.62)",
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, fontFamily: "Montserrat" }}>
            Fairness
          </Typography>
          <div style={{ height: 500 }}>
            <Bar data={chartData} options={monthlyChartOptions} />
          </div>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, md: 3 }}>
        <Paper
          sx={{
            p: 3,
            height: "100%",
            boxShadow: 3,
            background: "linear-gradient(135deg, #C7E8F1, #F5E3DC, #FDE2D9)",
            border: "1px solid rgba(226, 0, 26, 0.62)",
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, fontFamily: "Montserrat" }}>
            Range Distribution
          </Typography>
          <div style={{ height: 500 }}>
            <Bar data={funnelData} options={funnelChartOptions} />
          </div>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default FairnessCharts;
