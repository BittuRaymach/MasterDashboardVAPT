// ProductivityWaterfall.jsx
import { useState } from "react";
import { Box, Typography, Paper } from "@mui/material";
import Chart from "react-apexcharts";
import DrillDownModal from "../DrillDown/DrillDownModal"; // adjust path
import { Target } from "lucide-react";

const ProductivityWaterfall = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSegmentData, setSelectedSegmentData] = useState(null);

  // Define categories here so we can close over them in the event handler
  const categories = [
    "Planned Flying",
    "Recovery Flying",
    "Sick Impact",
    "Ops Disruptions",
    "Weather Cancellations",
    "Crew Shortage",
    "Training Overrun",
    "Actual Flying",
  ];

  const chartOptions = {
    chart: {
      type: "bar",
      height: 460,
      toolbar: { show: false },
      zoom: { enabled: false },
      background: "transparent",
      fontFamily: "Montserrat, sans-serif",
      events: {
        dataPointSelection: (event, chartContext, config) => {
          const idx = config.dataPointIndex;
          const segmentName = categories[idx]; // ← use closed-over categories
          const segmentValue = series[0].data[idx];

          // Skip non-interactive bars
          if (
            segmentName === "Actual Flying" ||
            segmentName === "Planned Flying"
          ) {
            return;
          }

          console.log("Clicked:", segmentName, "Value:", segmentValue); // DEBUG

          const drillData = {
            title: segmentName || "Unknown Segment", // fallback only if really broken
            subtitle:
              segmentValue >= 0
                ? "Productivity gain factor"
                : "Productivity loss factor",
            currentValue:
              segmentValue >= 0 ? `+${segmentValue}` : segmentValue.toString(),
            unit: " hrs",
            breakdowns: [
              {
                title: "By Base",
                items: [
                  {
                    label: "COK - Kochi",
                    value: Math.round(Math.abs(segmentValue) * 0.25),
                  },
                  {
                    label: "BOM - Mumbai",
                    value: Math.round(Math.abs(segmentValue) * 0.22),
                  },
                  {
                    label: "DEL - Delhi",
                    value: Math.round(Math.abs(segmentValue) * 0.2),
                  },
                  {
                    label: "MAA - Chennai",
                    value: Math.round(Math.abs(segmentValue) * 0.18),
                  },
                  {
                    label: "Others",
                    value: Math.round(Math.abs(segmentValue) * 0.15),
                  },
                ],
              },
            ],
            rawData: {
              title: "Sample Incidents",
              headers: ["Date", "Flight", "Hours Lost", "Details"],
              rows: [
                ["15 Jan", "IX-611", "12 hrs", "Crew sick - no replacement"],
                ["14 Jan", "IX-234", "8 hrs", "Multiple sick calls"],
                ["13 Jan", "IX-789", "6 hrs", "Last-minute sick leave"],
              ],
            },
          };

          setSelectedSegmentData({ ...drillData });
          setModalOpen(true);
        },
      },
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "60%",
        distributed: true,
        dataLabels: { position: "center" },
        endingShape: "rounded",
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (val) =>
        (val >= 0 ? "+" : "") + Math.round(val).toLocaleString(),
      style: {
        fontSize: "13px",
        fontFamily: "Montserrat, sans-serif",
        colors: ["#ffffff"],
      },
      offsetY: -5,
    },
    xaxis: {
      categories, // ← reference the same array
      labels: {
        rotate: -35,
        rotateAlways: true,
        trim: false,
        style: {
          colors: "#cbd5e1",
          fontSize: "12px",
          fontFamily: "Montserrat, sans-serif",
        },
      },
      tickPlacement: "on",
    },
    yaxis: {
      labels: {
        formatter: (val) => (val / 1000).toFixed(0) + "k",
        style: {
          colors: "#94a3b8",
          fontSize: "12px",
          fontFamily: "Montserrat, sans-serif",
        },
      },
      min: 0,
      tickAmount: 5,
    },
    tooltip: {
      y: {
        formatter: (val) =>
          (val >= 0 ? "+" : "") + val.toLocaleString() + " hrs",
      },
      theme: "dark",
      style: { fontFamily: "Montserrat, sans-serif" },
    },
    legend: {
      show: true,
      position: "bottom",
      horizontalAlign: "left",
      fontSize: "13px",
      fontFamily: "Montserrat, sans-serif",
      labels: { colors: "#e2e8f0" },
      markers: { width: 12, height: 12, radius: 2 },
      customLegendItems: ["Gains", "Losses", "Final Result"],
    },
    colors: [
      "#64748b", // Planned
      "#22c55e", // Recovery
      "#ef4444", // Sick
      "#ef4444", // Ops Disruptions
      "#ef4444", // Weather
      "#ef4444", // Crew Shortage
      "#f97316", // Training Overrun
      "#fb923c", // Actual
    ],
    grid: {
      borderColor: "#334155",
      strokeDashArray: 4,
      yaxis: { lines: { show: true } },
      xaxis: { lines: { show: false } },
    },
  };

  const series = [
    {
      name: "Productivity Impact",
      data: [13000, 13280, 12600, 12080, 11700, 11360, 11160, 11160],
    },
  ];

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          bgcolor: "#0f172a",
          borderRadius: "12px",
          overflow: "hidden",
          fontFamily: "Montserrat, sans-serif",
          position: "relative",
          cursor: "pointer",
          "& .apexcharts-bar-area": {
            cursor: "pointer !important",
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: { xs: 2.5, md: 2 },
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: 2,
            borderBottom: "1px solid #1e293b",
          }}
        >
          <Box>
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{
                color: "#f8fafc",
                fontFamily: "Montserrat, sans-serif",
              }}
            >
              Productivity Waterfall
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#94a3b8",
                mt: 0.5,
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 500,
              }}
            >
              Where flying hours were gained or lost
            </Typography>
          </Box>

          <Box
            sx={{
              bgcolor: "#991b1b",
              color: "#ffffff",
              px: 2.5,
              py: 0.8,
              borderRadius: "999px",
              fontSize: "0.9rem",
              fontWeight: 600,
              whiteSpace: "nowrap",
              boxShadow: "0 4px 6px -1px rgba(0,0,0,0.3)",
            }}
          >
            Net: -1,840 hrs (-14.2%)
          </Box>
        </Box>

        {/* Chart */}
        <Box sx={{ height: { xs: 420, md: 480 }, px: 2, pt: 2, pb: 6 }}>
          <Chart
            options={chartOptions}
            series={series}
            type="bar"
            height="100%"
          />
        </Box>
      </Paper>

      {/* Modal – safe render */}
      {modalOpen && selectedSegmentData && (
        <DrillDownModal
          open={modalOpen}
          onOpenChange={(open) => {
            setModalOpen(open);
            if (!open) {
              setSelectedSegmentData(null);
            }
          }}
          data={selectedSegmentData}
          icon={<Target size={24} />}
        />
      )}
    </>
  );
};

export default ProductivityWaterfall;
