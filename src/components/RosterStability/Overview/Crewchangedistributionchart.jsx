import { useMemo } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  Alert,
} from "@mui/material";
import ReactApexChart from "react-apexcharts";
import { Activity } from "lucide-react";
import { DotsLoader } from "../../Loader/Loader";

const cardSx = {
  bgcolor: "#0f141b",
  border: "1px solid #333",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  cursor: "pointer",
  transition: "all 0.2s",
  "&:hover": { bgcolor: "#141a24" },
};

const CrewChangeDistributionChart = ({
  changeDistribution = [],
  apiStatus,
  onBarClick,
}) => {
  //? Helper function to format numbers with commas
  const formatNumber = (num) => {
    if (num === null || num === undefined) return "N/A";
    return num.toLocaleString();
  };

  const barOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        toolbar: { show: false },
        fontFamily: "Montserrat",
        animations: { enabled: false },
        selection: { enabled: true },
        events: {
          dataPointSelection: (event, chartContext, config) => {
            const idx = config.dataPointIndex;
            const band = changeDistribution[idx];
            if (!band || !onBarClick) return;
            onBarClick(band);
          },
        },
      },
      plotOptions: {
        bar: {
          borderRadius: 6,
          columnWidth: "60%",
          distributed: true,
          dataLabels: { position: "top" },
        },
      },
      colors: changeDistribution.map((d) => d.color),
      dataLabels: {
        enabled: false, //* Hide count and parcentage each bar
        formatter: (val, opts) => {
          const d = changeDistribution[opts.dataPointIndex];
          return d ? `${formatNumber(d.count)} (${d.percentage}%)` : val;
        },
        offsetY: -25,
        style: {
          fontSize: "11px",
          fontFamily: "Montserrat",
          fontWeight: 600,
          colors: ["#fff"],
        },
      },
      xaxis: {
        categories: changeDistribution.map((d) => d.range),
        labels: {
          style: {
            colors: "transparent",
            fontSize: "0px",
            fontFamily: "Montserrat",
          },
          rotate: -45,
          rotateAlways: false,
          hideOverlappingLabels: true,
          trim: true,
          maxHeight: 80,
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        labels: {
          style: { colors: "#bbb", fontSize: "12px", fontFamily: "Montserrat" },
        },
      },
      tooltip: {
        custom: ({ dataPointIndex }) => {
          const d = changeDistribution[dataPointIndex];
          return `
            <div style="background:#1e1e1e;border:1px solid #444;border-radius:8px;padding:12px;color:#eee;font-family:Montserrat">
              <div style="font-weight:600;">${d.range}</div>
              <div>${formatNumber(d.count.toLocaleString())} crew members</div>
              <div>${d.percentage}%</div>
            </div>`;
        },
      },
      grid: { borderColor: "#333" },
      states: { active: { filter: { type: "none" } } },
    }),
    [changeDistribution, onBarClick],
  );

  const barSeries = useMemo(
    () => [{ name: "Count", data: changeDistribution.map((d) => d.count) }],
    [changeDistribution],
  );

  return (
    <Card sx={cardSx}>
      <CardContent sx={{ flex: 1, pb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} mb={1}>
          <Activity size={20} color="#90caf9" />
          <Typography
            variant="h6"
            color="#f0f0f0"
            sx={{ fontFamily: "Montserrat" }}
          >
            Crew Change Distribution
          </Typography>
        </Stack>
        <Typography
          variant="body2"
          color="#aaa"
          mb={1.5}
          sx={{ fontFamily: "Montserrat" }}
        >
          Number of changes per crew member
        </Typography>

        {apiStatus === "loading" ? (
          <Box
            height={250}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <DotsLoader />
          </Box>
        ) : apiStatus === "failed" ? (
          <Box
            height={250}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Alert severity="error" sx={{ bgcolor: "#2a1a1a" }}>
              Failed to load data
            </Alert>
          </Box>
        ) : (
          <Box height={250}>
            <ReactApexChart
              options={barOptions}
              series={barSeries}
              type="bar"
              height="100%"
            />
          </Box>
        )}

        <Stack spacing={1.2} mt={2}>
          {changeDistribution.map((item) => (
            <Stack
              key={item.range}
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{
                color: "#e0e0e0",
                fontSize: "0.9rem",
                fontFamily: "Montserrat",
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <Box
                  width={10}
                  height={10}
                  borderRadius="50%"
                  bgcolor={item.color}
                />
                <Typography variant="body2" color="#ccc">
                  {item.range}
                </Typography>
              </Stack>
              <Typography fontWeight={600}>
                <span style={{ color: "#7291e6", fontFamily: "Montserrat" }}>
                  {formatNumber(item.count)}
                </span>
                <span
                  style={{
                    color: "#888",
                    fontFamily: "Montserrat",
                    marginLeft: "8px",
                  }}
                >
                  {item.percentage}%
                </span>
              </Typography>
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default CrewChangeDistributionChart;
