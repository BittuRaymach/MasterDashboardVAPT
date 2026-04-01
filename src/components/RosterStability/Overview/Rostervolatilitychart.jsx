// import { Card, CardContent, Typography, Box, Stack, Chip } from "@mui/material";
// import ReactApexChart from "react-apexcharts";
// import { TrendingUp } from "lucide-react";

// const COLOR_RED = "#ef4444";
// const COLOR_AMBER = "#f97316";
// const COLOR_GREEN = "#22c55e";

// const getVolatilityStatus = (value) => {
//   if (value < 51) return "red";
//   if (value <= 75) return "amber";
//   return "green";
// };

// const getStatusColor = (status) => {
//   if (status === "red") return COLOR_RED;
//   if (status === "amber") return COLOR_AMBER;
//   if (status === "green") return COLOR_GREEN;
//   return "#757575";
// };

// const cardSx = {
//   bgcolor: "#0f141b",
//   border: "1px solid #333",
//   height: "100%",
//   display: "flex",
//   flexDirection: "column",
//   cursor: "pointer",
//   transition: "all 0.2s",
//   "&:hover": { bgcolor: "#141a24" },
// };

// const RosterVolatilityChart = ({ volatilityIndex = 23.5, onClick }) => {
//   const status = getVolatilityStatus(volatilityIndex);
//   const statusColor = getStatusColor(status);

//   const gaugeOptions = {
//     chart: {
//       type: "radialBar",
//       fontFamily: "Montserrat",
//     },
//     plotOptions: {
//       radialBar: {
//         startAngle: -115,
//         endAngle: 115,
//         track: { background: "#2a2a2a", strokeWidth: "100%" },
//         dataLabels: { show: false },
//         hollow: { margin: 0, size: "58%" },
//       },
//     },
//     colors: [statusColor],
//     labels: ["Volatility Index"],
//     tooltip: { enabled: false },
//   };

//   return (
//     <Card sx={cardSx} onClick={onClick}>
//       <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", pb: 2 }}>
//         <Stack direction="row" alignItems="center" spacing={1.5} mb={1} width="100%">
//           <TrendingUp size={20} color="#90caf9" />
//           <Typography variant="h6" color="#f0f0f0" sx={{ fontFamily: "Montserrat" }}>
//             Roster Volatility Index
//           </Typography>
//         </Stack>

//         <Typography variant="body2" color="#aaa" mb={3} sx={{ textAlign: "left", fontFamily: "Montserrat" }}>
//           Overall measure of roster churn and instability
//         </Typography>

//         <Box sx={{ width: "100%", maxWidth: 340, flex: 1, position: "relative", mx: "auto" }}>
//           <ReactApexChart
//             options={gaugeOptions}
//             series={[volatilityIndex]}
//             type="radialBar"
//             height="100%"
//           />
//           <Box
//             sx={{
//               position: "absolute",
//               top: "58%",
//               left: "50%",
//               transform: "translate(-50%, -50%)",
//               textAlign: "center",
//             }}
//           >
//             <Typography
//               variant="h4"
//               fontWeight={700}
//               color={statusColor}
//               lineHeight={1}
//               sx={{ fontFamily: "Montserrat" }}
//             >
//               {volatilityIndex.toFixed(1)}
//             </Typography>
//             <Typography variant="caption" color="#aaa" sx={{ fontFamily: "Montserrat" }}>
//               / 100
//             </Typography>
//           </Box>
//         </Box>

//         <Chip
//           label={
//             status === "red"
//               ? "Critical"
//               : status === "amber"
//                 ? "Moderate"
//                 : "Stable"
//           }
//           size="small"
//           sx={{
//             mt: 2,
//             px: 3,
//             fontWeight: 600,
//             bgcolor: `${statusColor}22`,
//             color: statusColor,
//             border: `1px solid ${statusColor}55`,
//             fontFamily: "Montserrat",
//           }}
//         />
//       </CardContent>
//     </Card>
//   );
// };

// export default RosterVolatilityChart;

import { Card, CardContent, Typography, Box, Stack, Chip } from "@mui/material";
import ReactApexChart from "react-apexcharts";
import { TrendingUp } from "lucide-react";

const COLOR_RED = "#ef4444";
const COLOR_AMBER = "#f97316";
const COLOR_GREEN = "#22c55e";
const COLOR_NEUTRAL = "#757575";

const getVolatilityStatus = (value) => {
  if (value === 0) return "neutral"; // ✅ special case
  if (value < 51) return "red";
  if (value <= 75) return "amber";
  return "green";
};

const getStatusColor = (status) => {
  if (status === "red") return COLOR_RED;
  if (status === "amber") return COLOR_AMBER;
  if (status === "green") return COLOR_GREEN;
  return COLOR_NEUTRAL;
};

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

const RosterVolatilityChart = () => {
  const status = getVolatilityStatus(0);
  const statusColor = getStatusColor(status);

  const gaugeOptions = {
    chart: {
      type: "radialBar",
      fontFamily: "Montserrat",
      toolbar: { show: false }, // ✅ no popup toolbar
    },
    plotOptions: {
      radialBar: {
        startAngle: -115,
        endAngle: 115,
        track: { background: "#2a2a2a", strokeWidth: "100%" },
        dataLabels: { show: false },
        hollow: { margin: 0, size: "58%" },
      },
    },
    colors: [statusColor],
    labels: ["Volatility Index"],
    tooltip: { enabled: false }, // ✅ disable tooltip popup
  };

  return (
    <Card sx={cardSx}>
      <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", pb: 2 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} mb={1} width="100%">
          <TrendingUp size={20} color="#90caf9" />
          <Typography variant="h6" color="#f0f0f0" sx={{ fontFamily: "Montserrat" }}>
            Roster Volatility Index
          </Typography>
        </Stack>

        <Typography variant="body2" color="#aaa" mb={3} sx={{ textAlign: "left", fontFamily: "Montserrat" }}>
          Overall measure of roster churn and instability
        </Typography>

        <Box sx={{ width: "100%", maxWidth: 340, flex: 1, position: "relative", mx: "auto" }}>
          <ReactApexChart
            options={gaugeOptions}
            series={[0]}
            type="radialBar"
            height="100%"
          />
          <Box
            sx={{
              position: "absolute",
              top: "58%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              textAlign: "center",
            }}
          >
            <Typography
              variant="h4"
              fontWeight={700}
              color={statusColor}
              lineHeight={1}
              sx={{ fontFamily: "Montserrat" }}
            >
              {0} {/* ✅ show actual value */}
            </Typography>
            <Typography variant="caption" color="#aaa" sx={{ fontFamily: "Montserrat" }}>
              / 100
            </Typography>
          </Box>
        </Box>

        <Chip
          label={
            status === "red"
              ? "Critical"
              : status === "amber"
              ? "Moderate"
              : status === "green"
              ? "Stable"
              : "No Data"
          }
          size="small"
          sx={{
            mt: 2,
            px: 3,
            fontWeight: 600,
            bgcolor: `${statusColor}22`,
            color: statusColor,
            border: `1px solid ${statusColor}55`,
            fontFamily: "Montserrat",
          }}
        />
      </CardContent>
    </Card>
  );
};

export default RosterVolatilityChart;
