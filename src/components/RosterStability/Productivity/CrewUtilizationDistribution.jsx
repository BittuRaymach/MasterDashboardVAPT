// CrewUtilizationDistribution.jsx
import { useState } from "react";
import { Box, Typography, Paper, Chip } from "@mui/material";
import Chart from "react-apexcharts";
import DrillDownModal from "../DrillDown/DrillDownModal";
import { Users } from "lucide-react";

const CrewUtilizationDistribution = () => {
  const [filter, setFilter] = useState("both");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBandData, setSelectedBandData] = useState(null);

  const categories = [
    "0-60%",
    "60-70%",
    "70-80%",
    "80-90%",
    "90-100%",
    ">100%",
  ];

  // Planned vs Actual counts per band
  const bandData = [
    { planned: 45, actual: 62 }, // 0-60%
    { planned: 130, actual: 105 }, // 60-70%
    { planned: 280, actual: 260 }, // 70-80%
    { planned: 360, actual: 310 }, // 80-90%
    { planned: 170, actual: 220 }, // 90-100%
    { planned: 20, actual: 45 }, // >100%
  ];

  const chartOptions = {
    chart: {
      type: "bar",
      height: 460,
      toolbar: { show: false },
      zoom: { enabled: false },
      background: "transparent",
      fontFamily: "Montserrat",
      events: {
        dataPointSelection: (event, chartContext, config) => {
          const idx = config.dataPointIndex;
          const range = categories[idx];
          const { planned, actual } = bandData[idx] || {
            planned: 0,
            actual: 0,
          };

          const drillData = {
            title: `${range} Utilization Band`,
            subtitle: "Crew members in this utilization range",
            currentValue: actual,
            unit: " crew",
            breakdowns: [
              {
                title: "Planned vs Actual",
                items: [
                  { label: "Planned in Band", value: planned },
                  { label: "Actual in Band", value: actual },
                  {
                    label: "Shift",
                    value: actual - planned,
                    trend: actual >= planned ? "up" : "down",
                  },
                ],
              },
              {
                title: "By Base",
                items: [
                  {
                    label: "DEL - Delhi",
                    value: Math.round(actual * 0.28),
                    percentage: 28,
                  },
                  {
                    label: "BOM - Mumbai",
                    value: Math.round(actual * 0.24),
                    percentage: 24,
                  },
                  {
                    label: "BLR - Bangalore",
                    value: Math.round(actual * 0.2),
                    percentage: 20,
                  },
                  {
                    label: "Others",
                    value: Math.round(actual * 0.28),
                    percentage: 28,
                  },
                ],
              },
            ],
            contributors: {
              title: "Sample Crew in Band",
              items: [
                {
                  rank: 1,
                  name: "CREW-4521",
                  value: "84.2%",
                  subLabel: "DEL base",
                },
                {
                  rank: 2,
                  name: "CREW-7832",
                  value: "85.7%",
                  subLabel: "BOM base",
                },
                {
                  rank: 3,
                  name: "CREW-1256",
                  value: "88.1%",
                  subLabel: "BLR base",
                },
              ],
            },
          };

          setSelectedBandData(drillData);
          setModalOpen(true);
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "38%",
        borderRadius: 6,
        endingShape: "rounded",
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ["transparent"] },
    xaxis: {
      categories,
      labels: {
        style: {
          colors: "#cbd5e1",
          fontSize: "12.5px",
          fontFamily: "Montserrat",
        },
      },
      tickPlacement: "on",
    },
    yaxis: {
      labels: {
        formatter: (val) => val.toLocaleString(),
        style: {
          colors: "#94a3b8",
          fontSize: "12px",
          fontFamily: "Montserrat",
        },
      },
      min: 0,
      tickAmount: 4,
    },
    tooltip: {
      shared: true,
      intersect: false,
      custom: function ({ dataPointIndex, w }) {
        const range = w.globals.labels[dataPointIndex];
        const planned = bandData[dataPointIndex]?.planned || 0;
        const actual = bandData[dataPointIndex]?.actual || 0;
        const shift = actual - planned;

        return `
          <div style="
            background: #1e293b;
            border: 1px solid #334155;
            border-radius: 8px;
            padding: 12px 16px;
            color: #e2e8f0;
            font-family: Montserrat;
            min-width: 220px;
          ">
            <div style="font-weight: 600; color: #f1f5f9; margin-bottom: 8px;">
              Utilization: ${range}
            </div>
            <div style="display: flex; flex-direction: column; gap: 4px; font-size: 0.9rem;">
              <div>Planned Crew: <strong>${planned.toLocaleString()}</strong></div>
              <div>Actual Crew: <strong>${actual.toLocaleString()}</strong></div>
              <div style="color: ${shift >= 0 ? "#22c55e" : "#ef4444"}; font-weight: 600;">
                Shift: ${shift >= 0 ? "+" : ""}${shift.toLocaleString()} crew
              </div>
            </div>
          </div>
        `;
      },
      style: { fontFamily: "Montserrat" },
    },
    legend: {
      show: true,
      position: "top",
      labels: { colors: "#94a3b8", fontFamily: "Montserrat" },
    },
    colors: ["#64748b", "#3b82f6"],
    grid: {
      borderColor: "#334155",
      strokeDashArray: 4,
    },
    annotations: {
      xaxis: [
        {
          x: "80-90%",
          borderDashArray: 0,
          strokeDashArray: "3 3",
          borderWidth: 2,
          borderColor: "#f59e0b",
          label: {
            text: "Target",
            position: "top",
            orientation: "horizontal",
            style: {
              background: "#f59e0b",
              color: "#0f172a",
              fontSize: "11px",
              fontWeight: 700,
              padding: { left: 10, right: 10, top: 2, bottom: 4 },
              borderRadius: 6,
            },
            offsetY: -10,
            offsetX: 0,
          },
        },
      ],
    },
  };

  const baseSeries = [
    { name: "Planned", data: [40, 130, 280, 360, 170, 20] },
    { name: "Actual", data: [65, 105, 260, 310, 220, 45] },
  ];

  // Filter series based on chip selection
  const series = baseSeries.filter((s) => {
    if (filter === "planned") return s.name === "Planned";
    if (filter === "actual") return s.name === "Actual";
    return true; // both
  });

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          bgcolor: "#0f172a",
          borderRadius: "12px",
          overflow: "hidden",
          fontFamily: "Montserrat",
          cursor: "pointer",
          "& .apexcharts-bar-area": {
            cursor: "pointer !important",
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: { xs: 2.5, md: 3 },
            borderBottom: "1px solid #1e293b",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={700} sx={{ color: "#f8fafc" }}>
              Crew Utilization Distribution
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "#94a3b8", mt: 0.5, fontWeight: 500 }}
            >
              Number of crew by utilization band (Planned vs Actual)
            </Typography>
          </Box>

          {/* Chips */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Chip
              label="160 under-utilized"
              size="small"
              sx={{
                bgcolor: "#991b1b",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.82rem",
                px: 1,
                "&:hover": { bgcolor: "#7f1d1d" },
                border: filter === "actual" ? "2px solid #ffffff" : "none",
              }}
              onClick={() => setFilter(filter === "actual" ? "both" : "actual")}
            />

            <Chip
              label="45 over-utilized"
              size="small"
              sx={{
                bgcolor: "#b91c1c",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.82rem",
                px: 1,
                "&:hover": { bgcolor: "#991b1b" },
                border: filter === "planned" ? "2px solid #ffffff" : "none",
              }}
              onClick={() =>
                setFilter(filter === "planned" ? "both" : "planned")
              }
            />
          </Box>
        </Box>

        {/* Chart */}
        <Box
          sx={{ height: { xs: 420, md: 480, lg: 520 }, px: 2, pt: 1, pb: 5 }}
        >
          <Chart
            options={chartOptions}
            series={series}
            type="bar"
            height="100%"
          />
        </Box>
      </Paper>

      {/* Drill-down Modal */}
      {modalOpen && selectedBandData && (
        <DrillDownModal
          open={modalOpen}
          onOpenChange={(open) => {
            setModalOpen(open);
            if (!open) setSelectedBandData(null);
          }}
          data={selectedBandData}
          icon={<Users size={24} />}
        />
      )}
    </>
  );
};

export default CrewUtilizationDistribution;
