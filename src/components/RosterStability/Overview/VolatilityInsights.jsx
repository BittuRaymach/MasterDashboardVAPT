// import { useState, useMemo, useEffect, useRef } from "react";
// import { useSelector, useDispatch } from "react-redux";
// import {
//   Card,
//   CardContent,
//   Typography,
//   Box,
//   Stack,
//   Chip,
//   Tooltip as MuiTooltip,
//   Alert,
// } from "@mui/material";
// import ReactApexChart from "react-apexcharts";
// import {
//   Activity,
//   CalendarDays,
//   TrendingUp,
//   BarChartHorizontal,
// } from "lucide-react";
// import DrillDownModal from "../DrillDown/DrillDownModal";
// import CrewListModal from "./CrewListModal";
// import { useFilters } from "../../../Context/FilterContext";
// import { fetchCrewChangeDistribution } from "../../../app/features/RosterStability/getCrewChangeDistributionSlice";
// import { DotsLoader } from "../../Loader/Loader";

// // ── Colors ────────────────────────────────────────────────────────────────
// const COLOR_0_CHANGES = "#4caf50";
// const COLOR_1_2_CHANGES = "#ff9800";
// const COLOR_3PLUS = "#d32f2f";

// const COLOR_LOW = "#4caf5026";
// const COLOR_MED_LOW = "#66bb6a66";
// const COLOR_MED_HIGH = "#ff980066";
// const COLOR_HIGH = "#d32f2f66";

// const volatilityIndexBase = 23.5;

// // ── Helpers ───────────────────────────────────────────────────────────────
// const getHeatmapColor = (value) => {
//   if (value < 30) return COLOR_LOW;
//   if (value < 55) return COLOR_MED_LOW;
//   if (value < 80) return COLOR_MED_HIGH;
//   return COLOR_HIGH;
// };

// const getVolatilityStatus = (value) =>
//   value < 20 ? "low" : value < 35 ? "moderate" : "high";

// const getStatusColor = (status) => {
//   if (status === "low") return COLOR_0_CHANGES;
//   if (status === "moderate") return COLOR_1_2_CHANGES;
//   if (status === "high") return COLOR_3PLUS;
//   return "#757575";
// };

// const VolatilityInsights = () => {
//   const dispatch = useDispatch();
//   const { filters } = useFilters();

//   // Ref to track the current request promise
//   const requestRef = useRef(null);

//   // Redux state
//   const { data: crewChangeData, status: apiStatus } = useSelector(
//     (state) => state.crewChangeDistribution,
//   );

//   // Fetch data when filters change
//   useEffect(() => {
//     // Abort previous request if it exists
//     if (requestRef.current) {
//       requestRef.current.abort();
//     }

//     const apiFilters = {
//       MonthYear: filters.monthYear,
//       CrewType: filters.crewType !== "all" ? filters.crewType : undefined,
//       FleetType: filters.fleet !== "all" ? filters.fleet : undefined,
//       Base: filters.base !== "all" ? filters.base : undefined,
//       Rank: filters.rank !== "all" ? filters.rank : undefined,
//     };

//     // Remove undefined values
//     const cleanFilters = Object.fromEntries(
//       Object.entries(apiFilters).filter(([v]) => v !== undefined),
//     );

//     // Dispatch and store the promise to enable abort
//     const promise = dispatch(fetchCrewChangeDistribution(cleanFilters));
//     requestRef.current = promise;

//     // Cleanup function to abort on unmount or filter change
//     return () => {
//       if (requestRef.current) {
//         requestRef.current.abort();
//       }
//     };
//   }, [
//     dispatch,
//     filters.monthYear,
//     filters.crewType,
//     filters.fleet,
//     filters.base,
//     filters.rank,
//   ]);

//   // Transform API data to chart format
//   const changeDistribution = useMemo(() => {
//     if (!crewChangeData || crewChangeData.length === 0) {
//       return [
//         {
//           range: "0 Changes",
//           count: 0,
//           percentage: 0,
//           color: COLOR_0_CHANGES,
//           crews: [],
//           bases: [],
//         },
//         {
//           range: "1-2 Changes",
//           count: 0,
//           percentage: 0,
//           color: COLOR_1_2_CHANGES,
//           crews: [],
//           bases: [],
//         },
//         {
//           range: "3+ Changes",
//           count: 0,
//           percentage: 0,
//           color: COLOR_3PLUS,
//           crews: [],
//           bases: [],
//         },
//       ];
//     }

//     const totalCrew = crewChangeData.reduce(
//       (sum, item) => sum + item.totalCount,
//       0,
//     );
//     console.log("totalCrew", totalCrew);

//     return crewChangeData.map((item) => {
//       console.log("itemitemitemitem", item);
//       let color = COLOR_0_CHANGES;
//       if (item.changeType === "1-2 Changes") color = COLOR_1_2_CHANGES;
//       if (item.changeType === "3+ Changes") color = COLOR_3PLUS;

//       return {
//         range: item.changeType,
//         count: item.totalCount,
//         percentage:
//           totalCrew > 0 ? ((item.totalCount / totalCrew) * 100).toFixed(1) : 0,
//         color,
//         crews: item.changes || [],
//         bases: item.top5Bases || [],
//       };
//     });
//   }, [crewChangeData]);

//   // Mock adjustment
//   const volatilityIndex = filters.fleet === "b737" ? 28.5 : volatilityIndexBase;

//   const status = getVolatilityStatus(volatilityIndex);
//   const statusColor = getStatusColor(status);

//   // Modal states
//   const [modalOpen, setModalOpen] = useState(false);
//   const [selectedDrillData, setSelectedDrillData] = useState(null);
//   const [selectedIcon, setSelectedIcon] = useState(null);

//   // Stable heatmap data
//   const heatmapData = useMemo(() => {
//     const fixedValues = [
//       42, 28, 35, 65, 22, 31, 48, 19, 55, 72, 38, 45, 27, 33, 61, 24, 39, 68,
//       95, 51, 29, 44, 66, 37, 53, 81, 32, 47, 59, 26, 71,
//     ];

//     return Array.from({ length: 31 }, (_, i) => ({
//       day: i + 1,
//       changes:
//         filters.fleet === "b737"
//           ? Math.round(fixedValues[i] * 1.2)
//           : fixedValues[i], // Mock
//       color: getHeatmapColor(
//         filters.fleet === "b737"
//           ? Math.round(fixedValues[i] * 1.2)
//           : fixedValues[i],
//       ),
//     }));
//   }, [filters]);

//   // ── Bar chart (Crew Change Distribution) ───────────────────────────────
//   const barOptions = useMemo(
//     () => ({
//       chart: {
//         type: "bar",
//         toolbar: { show: false },
//         fontFamily: "Montserrat",
//         animations: { enabled: false },
//         selection: {
//           enabled: true,
//         },
//         events: {
//           dataPointSelection: (event, chartContext, config) => {
//             const idx = config.dataPointIndex;
//             const band = changeDistribution[idx];

//             if (!band) return;

//             // Optimization: Perform heavy transformations only if needed or inside the modal
//             const drillData = {
//               title: `Crew with ${band.range}`,
//               subtitle: "Detailed breakdown of crew distribution",
//               currentValue: band.count,
//               unit: " crew",
//               percentage: band.percentage,
//               // Pass raw data for the modal to handle rendering/filtering
//               rawCrewData: band.crews,
//               bases: band.bases,
//               color: band.color,
//             };

//             console.log("Opening modal with data:", drillData);
//             setSelectedIcon(<BarChartHorizontal size={24} />);
//             setSelectedDrillData(drillData);
//             setModalOpen(true);
//           },
//         },
//       },
//       plotOptions: {
//         bar: {
//           borderRadius: 6,
//           columnWidth: "60%",
//           distributed: true,
//           dataLabels: {
//             position: "top",
//           },
//         },
//       },
//       colors: changeDistribution.map((d) => d.color),
//       dataLabels: {
//         enabled: true,
//         formatter: function (val, opts) {
//           const idx = opts.dataPointIndex;
//           const d = changeDistribution[idx];
//           return d ? `${d.count} (${d.percentage}%)` : val;
//         },
//         offsetY: -25,
//         style: {
//           fontSize: "11px",
//           fontFamily: "Montserrat",
//           fontWeight: 600,
//           colors: ["#fff"],
//         },
//       },
//       xaxis: {
//         categories: changeDistribution.map((d) => d.range),
//         labels: {
//           style: {
//             colors: "transparent",
//             fontSize: "0px",
//             fontFamily: "Montserrat",
//           },
//           rotate: -45,
//           rotateAlways: false,
//           hideOverlappingLabels: true,
//           trim: true,
//           maxHeight: 80,
//         },
//         axisBorder: { show: false },
//         axisTicks: { show: false },
//       },
//       yaxis: {
//         labels: {
//           style: {
//             colors: "#bbb",
//             fontSize: "12px",
//             fontFamily: "Montserrat",
//           },
//         },
//       },
//       tooltip: {
//         custom: ({ dataPointIndex }) => {
//           const d = changeDistribution[dataPointIndex];
//           return `
//           <div style="background:#1e1e1e; border:1px solid #444; border-radius:8px; padding:12px; color:#eee; font-family:Montserrat">
//             <div style="font-weight:600;">${d.range}</div>
//             <div>${d.count.toLocaleString()} crew members</div>
//             <div>${d.percentage}%</div>
//           </div>`;
//         },
//       },
//       grid: { borderColor: "#333" },
//       states: {
//         active: {
//           filter: {
//             type: "none",
//           },
//         },
//       },
//     }),
//     [changeDistribution],
//   );

//   const barSeries = useMemo(
//     () => [
//       {
//         name: "Count",
//         data: changeDistribution.map((d) => d.count),
//       },
//     ],
//     [changeDistribution],
//   );

//   // ── Gauge chart (Volatility Index) ─────────────────────────────────────
//   const gaugeOptions = {
//     chart: {
//       type: "radialBar",
//       fontFamily: "Montserrat",
//       events: {
//         // radialBar doesn't have direct dataPointSelection → we use click on container
//       },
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

//   const gaugeSeries = [volatilityIndex];

//   const cardSx = {
//     bgcolor: "#0f141b",
//     border: "1px solid #333",
//     height: "100%",
//     display: "flex",
//     flexDirection: "column",
//     cursor: "pointer",
//     transition: "all 0.2s",
//     "&:hover": { bgcolor: "#141a24" },
//   };

//   // ── Drill-down handlers ────────────────────────────────────────────────
//   const handleHeatmapClick = (dayData) => {
//     const drillData = {
//       title: `Day ${dayData.day} Changes`,
//       subtitle: "All roster changes that occurred on this day",
//       currentValue: dayData.changes,
//       unit: " changes",
//       breakdowns: [
//         {
//           title: "By Change Type",
//           items: [
//             {
//               label: "Time Changes",
//               value: Math.round(dayData.changes * 0.35),
//               percentage: "35",
//               color: "hsl(24 95 53)",
//             },
//             // {
//             //   label: "Sick Leave",
//             //   value: Math.round(dayData.changes * 0.28),
//             //   percentage: "28",
//             //   color: "hsl(38 92% 50%)",
//             // },
//             {
//               label: "Base Changes",
//               value: Math.round(dayData.changes * 0.22),
//               percentage: "22",
//               color: "hsl(199 89% 48%)",
//             },
//             {
//               label: "Other",
//               value: Math.round(dayData.changes * 0.15),
//               percentage: "15",
//               color: "hsl(280 65% 60%)",
//             },
//           ],
//         },
//       ],
//       rawData: {
//         title: "Change Details",
//         headers: ["Time", "Crew", "Type", "Details"],
//         rows: [
//           ["06:15", "CREW-2341", "Time", "Flight delayed 2hrs"],
//           ["07:30", "CREW-5623", "Sick", "Medical leave"],
//           ["09:45", "CREW-8912", "Base", "Reassigned to BOM"],
//           ["11:20", "CREW-1234", "Time", "Schedule swap"],
//           ["14:00", "CREW-5678", "Other", "Training assigned"],
//         ],
//       },
//     };

//     setSelectedIcon(<CalendarDays size={24} />);
//     setSelectedDrillData(drillData);
//     setModalOpen(true);
//   };

//   const handleGaugeClick = () => {
//     const drillData = {
//       title: "Roster Volatility Index",
//       subtitle: "Composite measure of roster churn and instability",
//       currentValue: "23.5",
//       unit: "/100",
//       formula: {
//         components: [
//           { label: "Change Frequency", value: "0.35" },
//           { label: "Disruption Severity", value: "0.28" },
//           { label: "Distribution Skew", value: "0.22" },
//         ],
//         operator: "add",
//         result: "23.5",
//       },
//       breakdowns: [
//         {
//           title: "Component Factors",
//           items: [
//             {
//               label: "Change Frequency Score",
//               value: "8.2/30",
//               percentage: 27,
//             },
//             {
//               label: "Disruption Severity Score",
//               value: "6.8/30",
//               percentage: 23,
//             },
//             {
//               label: "Distribution Uniformity",
//               value: "5.1/20",
//               percentage: 26,
//             },
//             { label: "Recovery Time Factor", value: "3.4/20", percentage: 17 },
//           ],
//         },
//         {
//           title: "Status Thresholds",
//           items: [
//             {
//               label: "Low Volatility",
//               value: "0-20",
//               color: "hsl(142 70% 45%)",
//             },
//             {
//               label: "Moderate Volatility",
//               value: "20-35",
//               color: "hsl(38 92% 50%)",
//             },
//             {
//               label: "High Volatility",
//               value: "35-100",
//               color: "hsl(0 72% 51%)",
//             },
//           ],
//         },
//       ],
//     };

//     setSelectedIcon(<TrendingUp size={24} col />);
//     setSelectedDrillData(drillData);
//     setModalOpen(true);
//   };

//   return (
//     <>
//       <Box sx={{ display: "flex", alignItems: "center", mb: 2.5, mt: 1 }}>
//         <Box
//           sx={{
//             width: 5,
//             height: 24,
//             bgcolor: "#ff9800",
//             borderRadius: 1.5,
//             mr: 1.5,
//           }}
//         />
//         <Typography
//           variant="h6"
//           sx={{
//             fontWeight: 600,
//             fontSize: "1.18rem",
//             color: "#ffffff",
//             fontFamily: "Montserrat",
//           }}
//         >
//           Change & Volatility Insights
//         </Typography>
//       </Box>

//       <Box
//         sx={{
//           display: "grid",
//           gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr 1fr" },
//           gap: 3,
//           height: { lg: 460 },
//         }}
//       >
//         {/* 1. Crew Change Distribution – Bar Chart */}
//         <Card
//           sx={cardSx}
//           onClick={() => {
//             /* optional: open summary if no bar clicked */
//           }}
//         >
//           <CardContent sx={{ flex: 1, pb: 2 }}>
//             <Stack direction="row" alignItems="center" spacing={1.5} mb={1}>
//               <Activity size={20} color="#90caf9" />
//               <Typography
//                 variant="h6"
//                 color="#f0f0f0"
//                 sx={{ fontFamily: "Montserrat" }}
//               >
//                 Crew Change Distribution
//               </Typography>
//             </Stack>
//             <Typography
//               variant="body2"
//               color="#aaa"
//               mb={1.5}
//               sx={{ fontFamily: "Montserrat" }}
//             >
//               Number of changes per crew member
//             </Typography>

//             {apiStatus === "loading" ? (
//               <Box
//                 height={250}
//                 display="flex"
//                 alignItems="center"
//                 justifyContent="center"
//               >
//                 <DotsLoader />
//               </Box>
//             ) : apiStatus === "failed" ? (
//               <Box
//                 height={250}
//                 display="flex"
//                 alignItems="center"
//                 justifyContent="center"
//               >
//                 <Alert severity="error" sx={{ bgcolor: "#2a1a1a" }}>
//                   Failed to load data
//                 </Alert>
//               </Box>
//             ) : (
//               <Box height={250}>
//                 <ReactApexChart
//                   options={barOptions}
//                   series={barSeries}
//                   type="bar"
//                   height="100%"
//                 />
//               </Box>
//             )}

//             <Stack spacing={1.2} mt={2}>
//               {changeDistribution.map((item) => (
//                 <Stack
//                   key={item.range}
//                   direction="row"
//                   justifyContent="space-between"
//                   alignItems="center"
//                   sx={{
//                     color: "#e0e0e0",
//                     fontSize: "0.9rem",
//                     fontFamily: "Montserrat",
//                   }}
//                 >
//                   <Stack direction="row" spacing={1} alignItems="center">
//                     <Box
//                       width={10}
//                       height={10}
//                       borderRadius="50%"
//                       bgcolor={item.color}
//                     />
//                     <Typography variant="body2" color="#ccc">
//                       {item.range}
//                     </Typography>
//                   </Stack>
//                   <Typography fontWeight={600}>
//                     <span
//                       style={{ color: "#7291e6", fontFamily: "Montserrat" }}
//                     >
//                       {item.count}
//                     </span>
//                     <span
//                       style={{
//                         color: "#888",
//                         fontFamily: "Montserrat",
//                         marginLeft: "8px",
//                       }}
//                     >
//                       {item.percentage}%
//                     </span>
//                   </Typography>
//                 </Stack>
//               ))}
//             </Stack>
//           </CardContent>
//         </Card>

//         {/* 2. Daily Change Volume – Heatmap */}
//         <Card sx={cardSx}>
//           <CardContent sx={{ flex: 1, pb: 2 }}>
//             <Stack direction="row" alignItems="center" spacing={1.5} mb={1}>
//               <CalendarDays size={20} color="#90caf9" />
//               <Typography
//                 variant="h6"
//                 color="#f0f0f0"
//                 sx={{ fontFamily: "Montserrat" }}
//               >
//                 Daily Change Volume
//               </Typography>
//             </Stack>
//             <Typography
//               variant="body2"
//               color="#aaa"
//               mb={1}
//               sx={{ fontFamily: "Montserrat" }}
//             >
//               Change intensity by day of month
//             </Typography>

//             <Box
//               sx={{ width: "100%", maxWidth: 450, mx: "auto", mt: 0.5, mb: 2 }}
//             >
//               <Box
//                 sx={{
//                   display: "grid",
//                   gridTemplateColumns: "repeat(7, 1fr)",
//                   gap: "6px",
//                 }}
//               >
//                 {heatmapData.map((d) => (
//                   <MuiTooltip
//                     key={d.day}
//                     title={`Day ${d.day}: ${d.changes} changes`}
//                     arrow
//                   >
//                     <Box
//                       onClick={() => handleHeatmapClick(d)}
//                       sx={{
//                         aspectRatio: "1",
//                         borderRadius: "4px",
//                         display: "flex",
//                         alignItems: "center",
//                         justifyContent: "center",
//                         fontSize: "1rem",
//                         fontWeight: 600,
//                         bgcolor: d.color,
//                         color: "#eee",
//                         transition: "all 0.15s",
//                         fontFamily: "Montserrat",
//                         cursor: "pointer",
//                         "&:hover": {
//                           transform: "scale(1.12)",
//                           outline: "2px solid #90caf9",
//                           outlineOffset: -1,
//                         },
//                       }}
//                     >
//                       {d.day}
//                     </Box>
//                   </MuiTooltip>
//                 ))}
//               </Box>
//             </Box>

//             <Stack
//               direction="row"
//               justifyContent="space-between"
//               alignItems="center"
//               mt={1}
//               sx={{
//                 color: "#aaa",
//                 fontSize: "0.75rem",
//                 fontFamily: "Montserrat",
//               }}
//             >
//               <Typography variant="caption">Low</Typography>
//               <Stack direction="row" spacing={0.5}>
//                 <Box
//                   width={16}
//                   height={12}
//                   borderRadius={1}
//                   bgcolor={COLOR_LOW}
//                 />
//                 <Box
//                   width={16}
//                   height={12}
//                   borderRadius={1}
//                   bgcolor={COLOR_MED_LOW}
//                 />
//                 <Box
//                   width={16}
//                   height={12}
//                   borderRadius={1}
//                   bgcolor={COLOR_MED_HIGH}
//                 />
//                 <Box
//                   width={16}
//                   height={12}
//                   borderRadius={1}
//                   bgcolor={COLOR_HIGH}
//                 />
//               </Stack>
//               <Typography variant="caption">High</Typography>
//             </Stack>
//           </CardContent>
//         </Card>

//         {/* 3. Roster Volatility Index – Gauge */}
//         <Card sx={cardSx} onClick={handleGaugeClick}>
//           <CardContent
//             sx={{ flex: 1, display: "flex", flexDirection: "column", pb: 2 }}
//           >
//             <Stack
//               direction="row"
//               alignItems="center"
//               spacing={1.5}
//               mb={1}
//               width="100%"
//             >
//               <TrendingUp size={20} color="#90caf9" />
//               <Typography
//                 variant="h6"
//                 color="#f0f0f0"
//                 sx={{ fontFamily: "Montserrat" }}
//               >
//                 Roster Volatility Index
//               </Typography>
//             </Stack>

//             <Typography
//               variant="body2"
//               color="#aaa"
//               mb={3}
//               sx={{ textAlign: "left", fontFamily: "Montserrat" }}
//             >
//               Overall measure of roster churn and instability
//             </Typography>

//             <Box
//               sx={{
//                 width: "100%",
//                 maxWidth: 340,
//                 flex: 1,
//                 position: "relative",
//                 mx: "auto",
//               }}
//             >
//               <ReactApexChart
//                 options={gaugeOptions}
//                 series={gaugeSeries}
//                 type="radialBar"
//                 height="100%"
//               />
//               <Box
//                 sx={{
//                   position: "absolute",
//                   top: "58%",
//                   left: "50%",
//                   transform: "translate(-50%, -50%)",
//                   textAlign: "center",
//                 }}
//               >
//                 <Typography
//                   variant="h4"
//                   fontWeight={700}
//                   color={statusColor}
//                   lineHeight={1}
//                   sx={{ fontFamily: "Montserrat" }}
//                 >
//                   {volatilityIndex.toFixed(1)}
//                 </Typography>
//                 <Typography
//                   variant="caption"
//                   color="#aaa"
//                   sx={{ fontFamily: "Montserrat" }}
//                 >
//                   / 100
//                 </Typography>
//               </Box>
//             </Box>

//             <Chip
//               label={
//                 status === "low"
//                   ? "Low Volatility"
//                   : status === "moderate"
//                     ? "Moderate Volatility"
//                     : "High Volatility"
//               }
//               size="small"
//               sx={{
//                 mt: 2,
//                 px: 3,
//                 fontWeight: 600,
//                 bgcolor: `${statusColor}22`,
//                 color: statusColor,
//                 border: `1px solid ${statusColor}55`,
//                 fontFamily: "Montserrat",
//               }}
//             />
//           </CardContent>
//         </Card>
//       </Box>

//       {/* Drill-down Modal (for other charts if needed) */}
//       <DrillDownModal
//         open={modalOpen}
//         onOpenChange={setModalOpen}
//         data={selectedDrillData}
//         icon={selectedIcon}
//       />

//       {/* Enhanced Crew List Modal with Search and Sorting */}
//       <CrewListModal
//         open={modalOpen}
//         onClose={() => setModalOpen(false)}
//         data={selectedDrillData}
//         icon={selectedIcon}
//       />
//     </>
//   );
// };

// export default VolatilityInsights;

import { useState, useMemo, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Box, Typography } from "@mui/material";
import { BarChartHorizontal, CalendarDays, TrendingUp } from "lucide-react";

import DrillDownModal from "../DrillDown/DrillDownModal";
import CrewListModal from "./CrewListModal";
import { useFilters } from "../../../Context/FilterContext";
import { fetchCrewChangeDistribution } from "../../../app/features/RosterStability/getCrewChangeDistributionSlice";
import { fetchDailyChangeVolume } from "../../../app/features/RosterStability/getDailyChangeVolumeSlice";

// ── Sub-components ────────────────────────────────────────────────────────────
import CrewChangeDistributionChart from "./Crewchangedistributionchart";
import DailyChangeVolumeChart from "./Dailychangevolumechart";
import RosterVolatilityChart from "./Rostervolatilitychart";

// ── Constants ─────────────────────────────────────────────────────────────────
const COLOR_0_CHANGES = "#4caf50";
const COLOR_1_2_CHANGES = "#ff9800";
const COLOR_3PLUS = "#d32f2f";

const getHeatmapColor = (value) => {
  if (value < 51) return "#ef444466"; // Red with opacity
  if (value <= 75) return "#f9731666"; // Amber with opacity
  return "#22c55e66"; // Green with opacity
};

const volatilityIndexBase = 23.5;

const VolatilityInsights = () => {
  const dispatch = useDispatch();
  const { appliedFilters } = useFilters();
  const requestRef = useRef(null);

  const { data: crewChangeData, status: apiStatus } = useSelector(
    (state) => state.crewChangeDistribution,
  );
  const { data: dailyChangeData, status: dailyStatus } = useSelector(
    (state) => state.dailyChangeVolume,
  );

  // ── Fetch on filter change ────────────────────────────────────────────────
  useEffect(() => {
    if (requestRef.current) requestRef.current.abort();

    const apiFilters = {
      MonthYear: appliedFilters.monthYear || undefined,
      ...(appliedFilters.crewType?.length > 0 && { CrewType: appliedFilters.crewType.join(",") }),
      ...(appliedFilters.crewStatus?.length > 0 && { CrewStatus: appliedFilters.crewStatus.join(",") }),
      ...(appliedFilters.fleet?.length > 0 && { FleetType: appliedFilters.fleet.join(",") }),
      ...(appliedFilters.base?.length > 0 && { Base: appliedFilters.base.join(",") }),
      ...(appliedFilters.rank?.length > 0 && { Rank: appliedFilters.rank.join(",") }),
    };

    const cleanFilters = Object.fromEntries(
      Object.entries(apiFilters).filter(([, v]) => v !== undefined),
    );

    const promise = dispatch(fetchCrewChangeDistribution(cleanFilters));
    const dailyVolumePromise = dispatch(fetchDailyChangeVolume(cleanFilters));
    requestRef.current = {
      abort: () => {
        promise.abort();
        dailyVolumePromise.abort();
      },
    };

    return () => {
      if (requestRef.current) requestRef.current.abort();
    };
  }, [
    dispatch,
    appliedFilters.monthYear,
    appliedFilters.crewType,
    appliedFilters.crewStatus,
    appliedFilters.fleet,
    appliedFilters.base,
    appliedFilters.rank,
  ]);

  // ── Transform API data ────────────────────────────────────────────────────
  const changeDistribution = useMemo(() => {
    if (!crewChangeData || crewChangeData.length === 0) {
      return [
        {
          range: "0 Changes",
          count: 0,
          percentage: 0,
          color: COLOR_0_CHANGES,
          crews: [],
          bases: [],
        },
        {
          range: "1-2 Changes",
          count: 0,
          percentage: 0,
          color: COLOR_1_2_CHANGES,
          crews: [],
          bases: [],
        },
        {
          range: "3+ Changes",
          count: 0,
          percentage: 0,
          color: COLOR_3PLUS,
          crews: [],
          bases: [],
        },
      ];
    }

    const totalCrew = crewChangeData.reduce(
      (sum, item) => sum + item.totalCount,
      0,
    );

    return crewChangeData.map((item) => {
      let color = COLOR_0_CHANGES;
      if (item.changeType === "1-2 Changes") color = COLOR_1_2_CHANGES;
      if (item.changeType === "3+ Changes") color = COLOR_3PLUS;

      return {
        range: item.changeType,
        count: item.totalCount,
        percentage:
          totalCrew > 0 ? ((item.totalCount / totalCrew) * 100).toFixed(1) : 0,
        color,
        crews: item.changes || [],
        bases: item.top5Bases || [],
      };
    });
  }, [crewChangeData]);

  // ── Heatmap data ──────────────────────────────────────────────────────────
  const heatmapData = useMemo(() => {
    if (!dailyChangeData || dailyChangeData.length === 0) {
      // Default to 31 days if no data at all
      return Array.from({ length: 31 }, (_, i) => ({
        day: i + 1,
        changes: 0,
        color: getHeatmapColor(0),
      }));
    }

    // Derive month/year from first record (PlannedDutyDate or MonthYear)
    const sampleDate = dailyChangeData[0].PlannedDutyDate || "";
    let year, month;

    if (sampleDate) {
      // PlannedDutyDate format: "YYYY-MM-DD"
      [year, month] = sampleDate.split("-").map(Number);
    } else if (dailyChangeData[0].MonthYear) {
      // MonthYear format: "YYYY-MM"
      [year, month] = dailyChangeData[0].MonthYear.split("-").map(Number);
    }

    // Get days in month dynamically
    const daysInMonth = new Date(year, month, 0).getDate();

    const heatmap = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dayStr = day.toString().padStart(2, "0");
      const dayData = dailyChangeData.find((d) =>
        d.PlannedDutyDate?.endsWith(`-${dayStr}`),
      );

      if (dayData) {
        return {
          day,
          changes: `${dayData.StabilityPercentage}%`,
          color: getHeatmapColor(dayData.StabilityPercentage || 0),
          rawData: dayData,
        };
      }
      return { day, changes: 0, color: getHeatmapColor(0) };
    });

    return heatmap;
  }, [dailyChangeData]);

  const volatilityIndex = appliedFilters.fleet?.includes("b737") ? 28.5 : volatilityIndexBase;

  //? ── Modal state: CrewListModal (bar + heatmap) ────────────────────────────
  const [crewModalOpen, setCrewModalOpen] = useState(false);
  const [crewModalData, setCrewModalData] = useState(null);
  const [crewModalIcon, setCrewModalIcon] = useState(null);

  //? ── Modal state: DrillDownModal (gauge only) ──────────────────────────────
  const [drillModalOpen, setDrillModalOpen] = useState(false);
  const [drillModalData, setDrillModalData] = useState(null);
  const [drillModalIcon, setDrillModalIcon] = useState(null);

  // ── Handlers ──────────────────────────────────────────────────────────────

  //* Bar chart → CrewListModal
  const handleBarClick = (band) => {
    setCrewModalIcon(<BarChartHorizontal size={24} />);
    setCrewModalData({
      mode: "crew", // → picks "crew" column schema
      tableTitle: "Crew in this Range",
      title: `Crew with ${band.range}`,
      subtitle: "Detailed breakdown of crew distribution",
      currentValue: band.count,
      unit: " crew",
      percentage: band.percentage,
      rawCrewData: band.crews,
      bases: band.bases,
      color: band.color,
    });
    setCrewModalOpen(true);
  };

  //* Heatmap → CrewListModal
  const handleHeatmapClick = (dayData) => {
    if (!dayData.rawData) return;

    // Use the SAME colour the heatmap cell has (strip opacity suffix for clean hex)
    // dayData.color is e.g. "#ef444466" → strip last 2 chars → "#ef4444"
    const solidColor =
      dayData.color?.length === 9
        ? dayData.color.slice(0, 7) // "#RRGGBBAA" → "#RRGGBB"
        : (dayData.color ?? "#90caf9");

    setCrewModalIcon(<CalendarDays size={24} />);
    setCrewModalData({
      mode: "daily", // → picks "daily" column schema
      tableTitle: "Change Details",
      title: `Day ${dayData.day} Changes`,
      subtitle: `Planned Duty Date: ${dayData.rawData.PlannedDutyDate}`,
      currentValue: dayData.rawData.TotalCrew,
      unit: " crew",
      color: solidColor, // ← same colour as the heatmap cell
      breakdowns: [
        {
          title: "By Change Type",
          items: dayData.rawData.parsedDisruptions.map((d) => ({
            label: `${d.typename} Changes`,
            value: d.count,
            percentage: d.percentage.toFixed(1),
            color:
              d.typename === "Base"
                ? "hsl(199 89% 48%)"
                : d.typename === "Duty"
                  ? "hsl(38 92% 50%)"
                  : "hsl(24 95% 53%)",
          })),
        },
      ],
      rawCrewData: dayData.rawData.parsedCrewChanges.map((c) => ({
        id: c.id,
        name: c.name,
        count: c.changes,
        crewType: c.type ?? c.crewType ?? "—", // normalise here too for safety
      })),
    });
    setCrewModalOpen(true);
  };

  // Gauge → DrillDownModal
  const handleGaugeClick = () => {
    setDrillModalIcon(<TrendingUp size={24} />);
    setDrillModalData({
      title: "Roster Volatility Index",
      subtitle: "Composite measure of roster churn and instability",
      currentValue: "23.5",
      unit: "/100",
      formula: {
        components: [
          { label: "Change Frequency", value: "0.35" },
          { label: "Disruption Severity", value: "0.28" },
          { label: "Distribution Skew", value: "0.22" },
        ],
        operator: "add",
        result: "23.5",
      },
      breakdowns: [
        {
          title: "Component Factors",
          items: [
            {
              label: "Change Frequency Score",
              value: "8.2/30",
              percentage: 27,
            },
            {
              label: "Disruption Severity Score",
              value: "6.8/30",
              percentage: 23,
            },
            {
              label: "Distribution Uniformity",
              value: "5.1/20",
              percentage: 26,
            },
            { label: "Recovery Time Factor", value: "3.4/20", percentage: 17 },
          ],
        },
        {
          title: "Status Thresholds",
          items: [
            {
              label: "Low Volatility",
              value: "0-20",
              color: "hsl(142 70% 45%)",
            },
            {
              label: "Moderate Volatility",
              value: "20-35",
              color: "hsl(38 92% 50%)",
            },
            {
              label: "High Volatility",
              value: "35-100",
              color: "hsl(0 72% 51%)",
            },
          ],
        },
      ],
    });
    setDrillModalOpen(true);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2.5, mt: 1 }}>
        <Box
          sx={{
            width: 5,
            height: 24,
            bgcolor: "#ff9800",
            borderRadius: 1.5,
            mr: 1.5,
          }}
        />
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: "1.18rem",
            color: "#ffffff",
            fontFamily: "Montserrat",
          }}
        >
          Change & Volatility Insights
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr 1fr" },
          gap: 3,
          height: { lg: 460 },
        }}
      >
        {/* //* 1. Crew Change Distribution */}
        <CrewChangeDistributionChart
          changeDistribution={changeDistribution}
          apiStatus={apiStatus}
          onBarClick={handleBarClick}
        />

        {/* //* 2. Daily Change Volume */}
        <DailyChangeVolumeChart
          heatmapData={heatmapData}
          onDayClick={handleHeatmapClick}
          isLoading={dailyStatus === "loading"}
        />

        {/* //* 3. Roster Volatility Index */}
        <RosterVolatilityChart
          volatilityIndex={volatilityIndex}
          onClick={handleGaugeClick}
        />
      </Box>

      {/* //* Popup for Roster Volatility Index */}
      <DrillDownModal
        open={drillModalOpen}
        onOpenChange={setDrillModalOpen}
        data={drillModalData}
        icon={drillModalIcon}
      />

      {/* //* Popup for Crew Change Distribution and Daily Change Volume */}
      <CrewListModal
        open={crewModalOpen}
        onClose={() => setCrewModalOpen(false)}
        data={crewModalData}
        icon={crewModalIcon}
      />
    </>
  );
};

export default VolatilityInsights;
