import { useState, useMemo } from "react";
import { Box, Typography, Paper, useTheme } from "@mui/material";
import ApexChart from "react-apexcharts";
import { ChartLine } from "lucide-react";
import DrillDownModal from "../DrillDown/DrillDownModal";
import { useSelector } from "react-redux";

const formatMonthYear = (monthYear) => {
  if (!monthYear) return "";
  const [year, month] = monthYear.split("-");
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${monthNames[parseInt(month, 10) - 1]} ${year.slice(2)}`;
};

const StabilityTrendChart = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const montserrat = "Montserrat, sans-serif";

  const { data: stabilityTrendData, status } = useSelector(
    (state) => state.stabilityTrend,
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMonthData, setSelectedMonthData] = useState(null);

  const chartData = useMemo(() => {
    if (!Array.isArray(stabilityTrendData) || stabilityTrendData.length === 0)
      return [];
    const sorted = [...stabilityTrendData]
      .sort((a, b) => a.MonthYear.localeCompare(b.MonthYear))
      .slice(-6);
    return sorted.map((item) => ({
      month: formatMonthYear(item.MonthYear),
      monthYear: item.MonthYear,
      current: item.RosterStabilityPercentage,
      _raw: item,
    }));
  }, [stabilityTrendData]);

  const categories = useMemo(() => chartData.map((d) => d.month), [chartData]);
  const currentSeries = useMemo(
    () => chartData.map((d) => d.current),
    [chartData],
  );

  const buildDrillData = (entry) => {
    const raw = entry._raw;
    const stability = raw.RosterStabilityPercentage;
    const yoyAll = raw.YearOnYearComparison || [];

    const yoyStability = yoyAll.find(
      (y) => y.metric === "Stability" && y.current !== null,
    );
    const yoyDisruption = yoyAll.find(
      (y) => y.metric === "Disruption" && y.current !== null,
    );

    return {
      title: `Stability — ${entry.month}`,
      subtitle: "Detailed breakdown for the selected month",
      currentValue: stability.toFixed(1),
      unit: "%",
      breakdowns: [
        {
          title: "By Crew Type",
          items: [
            { label: "Cockpit Crew", value: `${raw.CockpitCrew}%` },
            { label: "Cabin Crew", value: `${raw.CabinCrew}%` },
          ],
        },
        {
          title: "By Fleet",
          items: (raw.Fleet || []).map((f) => ({
            label: f.fleetType,
            value: `${f.fleetPercentage}%`,
          })),
        },
        // {
        //   title: "Weekly Breakdown",
        //   items: [
        //     { label: "Week 1", value: `${raw.Week1Percentage}%` },
        //     { label: "Week 2", value: `${raw.Week2Percentage}%` },
        //     { label: "Week 3", value: `${raw.Week3Percentage}%` },
        //     { label: "Week 4", value: `${raw.Week4Percentage}%` },
        //   ],
        // },
      ],
      contributors: {
        title: "Disruption Type Breakdown",
        items: (raw.DisruptionType || []).map((d, i) => ({
          rank: i + 1,
          name: d.type,
          value: `${d.count.toLocaleString()} (${d.percentage}%)`,
          subLabel: "",
        })),
      },
      rawData: yoyStability
        ? {
            title: "Year-on-Year Comparison",
            headers: ["Metric", "Current", "Last Year", "Change"],
            rows: [
              [
                "Stability %",
                `${yoyStability.current}%`,
                `${yoyStability.lastYear}%`,
                `${yoyStability.change >= 0 ? "+" : ""}${yoyStability.change.toFixed(2)}%`,
              ],
              [
                "Disruptions",
                yoyDisruption
                  ? Number(yoyDisruption.current).toLocaleString()
                  : raw.DisruptedCount.toLocaleString(),
                yoyDisruption
                  ? Number(yoyDisruption.lastYear).toLocaleString()
                  : "—",
                yoyDisruption
                  ? `${yoyDisruption.change >= 0 ? "+" : ""}${Number(yoyDisruption.change).toFixed(0)}`
                  : "—",
              ],
              ["Avg Changes/Crew", raw.AvgCrewChanges, "—", "—"],
            ],
          }
        : {
            title: "Month Summary",
            headers: ["Metric", "Value"],
            rows: [
              ["Total Activities", raw.TotalActivities.toLocaleString()],
              ["Disrupted Count", raw.DisruptedCount.toLocaleString()],
              ["Avg Changes/Crew", raw.AvgCrewChanges],
            ],
          },
    };
  };

  const chartOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        height: "100%",
        toolbar: { show: false },
        fontFamily: montserrat,
        animations: { enabled: false },
        zoom: { enabled: false },
        events: {
          dataPointSelection: (_event, _ctx, config) => {
            const idx = config.dataPointIndex;
            const entry = chartData[idx];
            if (!entry) return;
            setSelectedMonthData(buildDrillData(entry));
            setModalOpen(true);
          },
        },
      },
      colors: ["#48BFC6"],
      plotOptions: {
        bar: {
          borderRadius: 6,
          columnWidth: "50%",
          dataLabels: { position: "top" },
        },
      },
      dataLabels: {
        enabled: true,
        formatter: (val) => `${val.toFixed(1)}%`,
        offsetY: -20,
        style: {
          fontSize: "11px",
          fontFamily: montserrat,
          colors: ["#F8FAFC"],
        },
      },
      xaxis: {
        categories,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
          rotate: -35,
          style: {
            colors: "#F8FAFC",
            fontSize: "11px",
            fontFamily: montserrat,
          },
        },
      },
      yaxis: {
        min: 0,
        max: 100,
        tickAmount: 6,
        labels: {
          formatter: (val) => `${Math.round(val)}%`,
          style: {
            colors: "#F8FAFC",
            fontSize: "11px",
            fontFamily: montserrat,
          },
        },
      },
      grid: { borderColor: "#e2e8f03d", strokeDashArray: 8 },
      legend: { show: false },
      tooltip: {
        theme: isDark ? "dark" : "light",
        style: { fontFamily: montserrat },
        x: {
          formatter: (_val, { dataPointIndex }) =>
            chartData[dataPointIndex]?.month || _val,
        },
        y: {
          formatter: (val) => (val !== null ? `${val.toFixed(1)}%` : "N/A"),
        },
      },
      // annotations: {
      //   yaxis: [
      //     {
      //       y: 85,
      //       strokeDashArray: 4,
      //       borderColor: "#14d393",
      //       label: {
      //         text: "Target 85%",
      //         position: "right",
      //         offsetX: 25,
      //         style: {
      //           color: "#00754e",
      //           background: isDark ? "#1e293b" : "#f1f5f9",
      //           fontSize: "11px",
      //           fontFamily: montserrat,
      //           padding: { left: 8, right: 8, top: 4, bottom: 4 },
      //         },
      //       },
      //     },
      //   ],
      // },
    }),
    [chartData, categories, isDark],
  );

  const series = useMemo(
    () => [{ name: "Stability %", data: currentSeries }],
    [currentSeries],
  );

  const rangeLabel = useMemo(() => {
    if (chartData.length < 2) return "";
    return `${chartData[0].month} – ${chartData[chartData.length - 1].month}`;
  }, [chartData]);

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          height: "100%",
          bgcolor: "#0B101D",
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            mb: 2,
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <ChartLine size={26} color="#F97015" strokeWidth={2.2} />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontFamily: montserrat,
                  color: "#F8FAFC",
                  letterSpacing: "-0.2px",
                }}
              >
                Stability Trend
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{
                color: "#94A3B8",
                fontFamily: montserrat,
                mt: 0.5,
                pl: "38px",
              }}
            >
              {status === "loading"
                ? "Loading..."
                : `Month-on-month roster stability${rangeLabel ? ` · ${rangeLabel}` : ""}`}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flex: 1, minHeight: 320 }}>
          {status === "loading" || chartData.length === 0 ? (
            <Box
              sx={{
                height: "100%",
                minHeight: 320,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden",
                borderRadius: 2,
                bgcolor: "#0f172a",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(249,115,22,0.07) 50%, transparent 100%)",
                  animation: "shimmer 1.8s infinite",
                  "@keyframes shimmer": {
                    "0%": { transform: "translateX(-100%)" },
                    "100%": { transform: "translateX(100%)" },
                  },
                }}
              />
              <Typography
                sx={{
                  color: "#475569",
                  fontFamily: montserrat,
                  fontSize: "0.9rem",
                }}
              >
                {status === "loading"
                  ? "Loading trend data…"
                  : "No data available"}
              </Typography>
            </Box>
          ) : (
            <ApexChart
              options={chartOptions}
              series={series}
              type="bar"
              height="100%"
              width="100%"
            />
          )}
        </Box>
      </Paper>

      <DrillDownModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        data={selectedMonthData}
        icon={<ChartLine size={24} />}
      />
    </>
  );
};

export default StabilityTrendChart;
