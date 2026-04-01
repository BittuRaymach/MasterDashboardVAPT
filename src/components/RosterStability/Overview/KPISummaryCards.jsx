// import { useState } from "react";
// import { useSelector } from "react-redux";
// import { Grid, Box, Typography, Tooltip } from "@mui/material";
// import {
//   ShieldCheck,
//   AlertTriangle,
//   RefreshCw,
//   TrendingUp,
//   TrendingDown,
// } from "lucide-react";
// import DrillDownModal from "../DrillDown/DrillDownModal";
// import Loader from "../../Loader/Loader";

// const KPISummaryCards = () => {
//   const [modalOpen, setModalOpen] = useState(false);
//   const [selectedData, setSelectedData] = useState(null);
//   const [modalIcon, setModalIcon] = useState(null);

//   const {
//     data: kpiData,
//     status,
//     error,
//   } = useSelector((state) => state.stabilityKPI);
//   const { data: bottomBasesData } = useSelector((state) => state.bottomBases);
//   const { data: bottomCrewsData } = useSelector((state) => state.bottomCrews);

//   const formatNumber = (num) => {
//     if (num === null || num === undefined) return "N/A";
//     return num.toLocaleString();
//   };

//   // ── Derive Top 5 Contributing Bases from bottomBases API data ─────────────
//   const top5Bases = Array.isArray(bottomBasesData)
//     ? [...bottomBasesData]
//         .sort(
//           (a, b) =>
//             (b.BaseStability?.[0]?.disruptionCount ?? 0) -
//             (a.BaseStability?.[0]?.disruptionCount ?? 0),
//         )
//         .slice(0, 5)
//         .map((item, i) => {
//           const disruptions = item.BaseStability?.[0]?.disruptionCount ?? 0;
//           const totalDisruptions = Array.isArray(bottomBasesData)
//             ? bottomBasesData.reduce(
//                 (sum, b) => sum + (b.BaseStability?.[0]?.disruptionCount ?? 0),
//                 0,
//               )
//             : 1;
//           const pct =
//             totalDisruptions > 0
//               ? ((disruptions / totalDisruptions) * 100).toFixed(2)
//               : "0.0";
//           return {
//             rank: i + 1,
//             name: item.Base,
//             value: formatNumber(disruptions),
//             subLabel: `${pct}% of total`,
//           };
//         })
//     : [];

//   // ── Derive Top 10 Most Changed Crew from bottomCrews API data ─────────────
//   const top10Crew = Array.isArray(bottomCrewsData)
//     ? [...bottomCrewsData]
//         .sort((a, b) => (b.TotalDisruptions ?? 0) - (a.TotalDisruptions ?? 0))
//         .slice(0, 10)
//         .map((item, i) => {
//           const base = item.DayWiseDisruptions?.[0]?.base ?? "—";
//           return {
//             rank: i + 1,
//             name: item.Name,
//             subLabel: `${base} base · ${item.DayWiseDisruptions?.[0]?.rank ?? ""}`,
//             value: item.TotalDisruptions?.toString() ?? "—",
//           };
//         })
//     : [];

//   const handleOpen = (item) => {
//     const config = drillDownConfigs[item.title];
//     if (!config) return;
//     setSelectedData(config);
//     setModalIcon(<item.icon size={28} color="#ffffff" strokeWidth={2.25} />);
//     setModalOpen(true);
//   };

//   const kpis = [
//     {
//       title: "Roster Stability",
//       value: kpiData[0]?.RosterStabilityPercentage
//         ? `${kpiData[0]?.RosterStabilityPercentage} %`
//         : "N/A",
//       changeValue: `${(kpiData[0]?.RosterStabilityPercentage - kpiData[0]?.PrevRosterStabilityPercentage).toFixed(2)}%`,
//       changeLabel: "vs prev period",
//       isPositive:
//         kpiData[0]?.RosterStabilityPercentage >
//         kpiData[0]?.PrevRosterStabilityPercentage
//           ? "true"
//           : "false",
//       variant: "orange",
//       icon: ShieldCheck,
//       tooltip:
//         "Percentage of roster activities that remained unchanged from publication to operation. Higher is better.",
//     },
//     {
//       title: "Disrupted Activities",
//       value: formatNumber(kpiData[0]?.DisruptedCount),
//       changeValue: `${(((kpiData[0]?.PrevDisruptedCount - kpiData[0]?.DisruptedCount) / kpiData[0]?.PrevDisruptedCount) * 100).toFixed(2)}%`,
//       changeLabel: "vs prev period",
//       isPositive:
//         kpiData[0]?.DisruptedCount < kpiData[0]?.PrevDisruptedCount
//           ? "true"
//           : "false",
//       icon: AlertTriangle,
//       tooltip:
//         "Total number of roster activities that were modified after initial publication.",
//     },
//     {
//       title: "Avg Changes per Crew",
//       value: kpiData[0]?.AvgCrewChanges
//         ? kpiData[0]?.AvgCrewChanges.toFixed(2)
//         : "N/A",
//       changeValue: `${(kpiData[0]?.PrevAvgCrewChanges - kpiData[0]?.AvgCrewChanges).toFixed(2)}`,
//       changeLabel: "vs prev period",
//       isPositive:
//         kpiData[0]?.AvgCrewChanges < kpiData[0]?.PrevAvgCrewChanges
//           ? "true"
//           : "false",
//       icon: RefreshCw,
//       tooltip:
//         "Average number of roster modifications per crew member in the selected period.",
//     },
//     {
//       title: "MoM Stability Change",
//       value: kpiData[0]?.MomStabilityChange
//         ? `${kpiData[0]?.MomStabilityChange.toFixed(2)} %`
//         : "0%",
//       changeValue:
//         kpiData[0]?.RosterStabilityPercentage >
//         kpiData[0]?.PrevRosterStabilityPercentage
//           ? "Improving"
//           : "Declining",
//       changeLabel: "",
//       isPositive:
//         kpiData[0]?.RosterStabilityPercentage >
//         kpiData[0]?.PrevRosterStabilityPercentage
//           ? "true"
//           : "false",
//       noArrow: true,
//       icon:
//         kpiData[0]?.RosterStabilityPercentage >
//         kpiData[0]?.PrevRosterStabilityPercentage
//           ? TrendingUp
//           : TrendingDown,
//       tooltip:
//         "Month-over-month change in overall roster stability percentage.",
//     },
//   ];

//   const drillDownConfigs = {
//     "Disrupted Activities": {
//       title: "Disrupted Activities",
//       currentValue: kpiData[0]?.DisruptedCount
//         ? formatNumber(kpiData[0]?.DisruptedCount)
//         : "N/A",
//       unit: "",
//       subtitle: "Total number of roster activities modified after publication",
//       iconColor: "#22c55eb4",
//       formula: {
//         operator: "add",
//         components: [
//           {
//             label: "Time Changes",
//             value: kpiData[0]?.TimeChanges
//               ? formatNumber(kpiData[0]?.TimeChanges)
//               : "N/A",
//           },
//           {
//             label: "Base Changes",
//             value: kpiData[0]?.BaseReassignment
//               ? formatNumber(kpiData[0]?.BaseReassignment)
//               : "N/A",
//           },
//           {
//             label: "Other Duty",
//             value: kpiData[0]?.OtherDuty
//               ? formatNumber(kpiData[0]?.OtherDuty)
//               : "N/A",
//           },
//         ],
//         result: kpiData[0]
//           ? formatNumber(
//               kpiData[0]?.TimeChanges +
//                 kpiData[0]?.BaseReassignment +
//                 kpiData[0]?.OtherDuty,
//             )
//           : 0,
//         resultHighlight: true,
//       },
//       breakdowns: [
//         {
//           title: "By Category",
//           items: [
//             {
//               label: "Time Changes",
//               value: kpiData[0]?.TimeChanges
//                 ? formatNumber(kpiData[0]?.TimeChanges)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.TimeChanges / kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : 0,
//               color: "#f97316",
//             },
//             {
//               label: "Base Reassignment",
//               value: kpiData[0]?.BaseReassignment
//                 ? formatNumber(kpiData[0]?.BaseReassignment)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.BaseReassignment /
//                       kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : 0,
//               color: "#3b82f6",
//             },
//             {
//               label: "Other Duty",
//               value: kpiData[0]?.OtherDuty
//                 ? formatNumber(kpiData[0]?.OtherDuty)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.OtherDuty / kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : 0,
//               color: "#a855f7",
//             },
//           ],
//         },
//       ],
//       // ✅ Real bottomBases data
//       contributors: {
//         title: "Top 5 Bases by Disruption Count",
//         items:
//           top5Bases.length > 0
//             ? top5Bases
//             : [{ rank: 1, name: "No data", value: "—", subLabel: "" }],
//       },
//     },

//     "Roster Stability": {
//       title: "Roster Stability",
//       currentValue: kpiData[0]?.RosterStabilityPercentage
//         ? `${kpiData[0]?.RosterStabilityPercentage}`
//         : "N/A",
//       unit: "%",
//       subtitle:
//         "Percentage of roster activities unchanged from publication to operation",
//       iconColor: "#f97416c4",
//       formula: {
//         operator: "subtract",
//         components: [
//           {
//             label: "Total Activities",
//             value: kpiData[0]?.TotalActivities
//               ? formatNumber(kpiData[0]?.TotalActivities)
//               : "N/A",
//           },
//           {
//             label: "Disrupted",
//             value: kpiData[0]?.DisruptedCount
//               ? formatNumber(kpiData[0]?.DisruptedCount)
//               : "N/A",
//           },
//         ],
//         result:
//           kpiData[0]?.TotalActivities && kpiData[0]?.DisruptedCount
//             ? `${(((kpiData[0]?.TotalActivities - kpiData[0]?.DisruptedCount) / kpiData[0]?.TotalActivities) * 100).toFixed(1)}%`
//             : "N/A",
//       },
//       breakdowns: [
//         {
//           title: "By Disruption Type",
//           items: [
//             {
//               label: "Time Changes",
//               value: kpiData[0]?.TimeChanges
//                 ? formatNumber(kpiData[0]?.TimeChanges)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.TimeChanges / kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : "N/A",
//               color: "#f97316",
//             },
//             {
//               label: "Base Reassignment",
//               value: kpiData[0]?.BaseReassignment
//                 ? formatNumber(kpiData[0]?.BaseReassignment)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.BaseReassignment /
//                       kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : "N/A",
//               color: "#3b82f6",
//             },
//             {
//               label: "Other Duty",
//               value: kpiData[0]?.OtherDuty
//                 ? formatNumber(kpiData[0]?.OtherDuty)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.OtherDuty / kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : "N/A",
//               color: "#a855f7",
//             },
//           ],
//         },
//         {
//           title: "By Crew Type",
//           items: [
//             {
//               label: "Cockpit Crew",
//               value: kpiData[0]?.CockpitCrew
//                 ? formatNumber(kpiData[0]?.CockpitCrew)
//                 : "N/A",
//             },
//             {
//               label: "Cabin Crew",
//               value: kpiData[0]?.CabinCrew
//                 ? formatNumber(kpiData[0]?.CabinCrew)
//                 : "N/A",
//             },
//           ],
//         },
//       ],
//       // ✅ Real bottomBases data
//       contributors: {
//         title: "Top 5 Contributing Bases",
//         items:
//           top5Bases.length > 0
//             ? top5Bases
//             : [{ rank: 1, name: "No data", value: "—", subLabel: "" }],
//       },
//       rawData: {
//         title: "View Raw Activity Data",
//         headers: ["Base", "Disrupted", "Stability"],
//         rows: Array.isArray(bottomBasesData)
//           ? bottomBasesData.map((b) => [
//               b.Base,
//               formatNumber(b.BaseStability?.[0]?.disruptionCount ?? 0),
//               `${b.BaseStability?.[0]?.stabilityPercentage ?? "—"}%`,
//             ])
//           : [],
//       },
//     },

//     "Avg Changes per Crew": {
//       title: "Avg Changes per Crew",
//       currentValue: kpiData[0]?.AvgCrewChanges
//         ? formatNumber(kpiData[0]?.AvgCrewChanges)
//         : "N/A",
//       unit: "",
//       subtitle: "Average number of roster modifications per crew member",
//       iconColor: "#22c55e9c",
//       formula: {
//         operator: "divide",
//         components: [
//           {
//             label: "Total Changes",
//             value: kpiData[0]?.DisruptedCount
//               ? formatNumber(kpiData[0]?.DisruptedCount)
//               : "N/A",
//           },
//           {
//             label: "Active Crew",
//             value: kpiData[0]?.ActiveCrew
//               ? formatNumber(kpiData[0]?.ActiveCrew)
//               : "N/A",
//           },
//         ],
//         result: kpiData[0]
//           ? (kpiData[0]?.DisruptedCount / kpiData[0]?.ActiveCrew).toFixed(2)
//           : "N/A",
//       },
//       breakdowns: [
//         {
//           title: "Distribution",
//           items: [
//             {
//               label: "0 changes",
//               value: kpiData[0]?.ZeroChanges
//                 ? formatNumber(kpiData[0]?.ZeroChanges)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.ZeroChanges / kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : 0,
//               color: "#22c55e",
//             },
//             {
//               label: "1-2 changes",
//               value: kpiData[0]?.OneToTwoChanges
//                 ? formatNumber(kpiData[0]?.OneToTwoChanges)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.OneToTwoChanges / kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : 0,
//               color: "#f97316",
//             },
//             {
//               label: "3+ changes",
//               value: kpiData[0]?.ThreePlusChanges
//                 ? formatNumber(kpiData[0]?.ThreePlusChanges)
//                 : "N/A",
//               percentage: kpiData[0]?.DisruptedCount
//                 ? (
//                     (kpiData[0]?.ThreePlusChanges /
//                       kpiData[0]?.DisruptedCount) *
//                     100
//                   ).toFixed(1)
//                 : 0,
//               color: "#ef4444",
//             },
//           ],
//         },
//       ],
//       // ✅ Real bottomCrews data
//       contributors: {
//         title: "Top 10 Most Changed Crew",
//         items:
//           top10Crew.length > 0
//             ? top10Crew
//             : [{ rank: 1, name: "No data", value: "—", subLabel: "" }],
//       },
//     },

//     "MoM Stability Change": {
//       title: "MoM Stability Change",
//       currentValue: kpiData[0]?.MomStabilityChange
//         ? `${kpiData[0]?.RosterStabilityPercentage > kpiData[0]?.PrevRosterStabilityPercentage ? "+" : "-"}${kpiData[0]?.MomStabilityChange.toFixed(2)}`
//         : "N/A",
//       unit: "%",
//       subtitle: "Change in overall roster stability compared to previous month",
//       iconColor: "#22c55ec0",
//       formula: {
//         operator: "subtract",
//         components: [
//           {
//             label: "Current Month",
//             value: kpiData[0]?.RosterStabilityPercentage
//               ? `${kpiData[0]?.RosterStabilityPercentage}%`
//               : "N/A",
//           },
//           {
//             label: "Previous Month",
//             value: kpiData[0]?.PrevRosterStabilityPercentage
//               ? `${kpiData[0]?.PrevRosterStabilityPercentage}%`
//               : "N/A",
//           },
//         ],
//         result:
//           kpiData[0]?.RosterStabilityPercentage -
//           kpiData[0]?.PrevRosterStabilityPercentage
//             ? `${(kpiData[0]?.RosterStabilityPercentage - kpiData[0]?.PrevRosterStabilityPercentage).toFixed(2)}%`
//             : "N/A",
//       },
//       breakdowns: [
//         {
//           title: "Weekly Trend (Current Month)",
//           items: [
//             {
//               label: "Week 1",
//               value: kpiData[0]?.Week1Percentage
//                 ? `${kpiData[0]?.Week1Percentage}%`
//                 : "N/A",
//             },
//             {
//               label: "Week 2",
//               value: kpiData[0]?.Week2Percentage
//                 ? `${kpiData[0]?.Week2Percentage}%`
//                 : "N/A",
//             },
//             {
//               label: "Week 3",
//               value: kpiData[0]?.Week3Percentage
//                 ? `${kpiData[0]?.Week3Percentage}%`
//                 : "N/A",
//             },
//             {
//               label: "Week 4",
//               value: kpiData[0]?.Week4Percentage
//                 ? `${kpiData[0]?.Week4Percentage}%`
//                 : "N/A",
//             },
//           ],
//         },
//       ],
//       keyDrivers: [
//         { label: "Reduced Sick Leave", value: "-18%", trend: "up" },
//         { label: "Better Crew Planning", value: "+12%", trend: "up" },
//         { label: "Weather Improvements", value: "+8%", trend: "up" },
//       ],
//     },
//   };

//   if (status === "loading") return <Loader />;

//   if (status === "failed") {
//     console.error("KPI API Error:", error?.message || "Unknown error");
//     return (
//       <Box
//         sx={{
//           display: "flex",
//           flexDirection: "column",
//           alignItems: "center",
//           justifyContent: "center",
//           minHeight: 140,
//           width: "100%",
//           gap: 1.5,
//         }}
//       >
//         <Box
//           sx={{
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             width: 48,
//             height: 48,
//             borderRadius: "50%",
//             bgcolor: "rgba(239,68,68,0.1)",
//           }}
//         >
//           <AlertTriangle size={24} color="#ef4444" />
//         </Box>
//         <Typography
//           sx={{
//             color: "#f8fafc",
//             fontFamily: "Montserrat",
//             fontWeight: 700,
//             fontSize: "0.95rem",
//           }}
//         >
//           Unable to load KPI data
//         </Typography>
//         <Typography
//           sx={{
//             color: "#94a3b8",
//             fontFamily: "Montserrat",
//             fontSize: "0.8rem",
//             textAlign: "center",
//           }}
//         >
//           Something went wrong. Please try refreshing the page.
//         </Typography>
//       </Box>
//     );
//   }

//   return (
//     <>
//       <Box sx={{ overflowX: "auto", width: "100%" }}>
//         <Grid
//           container
//           spacing={2}
//           wrap="nowrap"
//           sx={{ width: "100%", minWidth: "800px" }}
//         >
//           {kpis.map((item, idx) => {
//             const borderColor =
//               item.variant === "orange"
//                 ? "#f97316"
//                 : item.isPositive
//                   ? "green"
//                   : "#ef4444";
//             const valueColor = item.isPositive ? "green" : "#ef4444";
//             const bgColor = item.variant === "orange" ? "#f97316" : "#0f172a";
//             const IconComp = item.icon;
//             const iconBg =
//               item.variant === "orange"
//                 ? "rgba(255,255,255,0.12)"
//                 : "rgba(255,255,255,0.04)";
//             const iconColor =
//               item.variant === "orange" ? "#ffffff" : borderColor;

//             return (
//               <Grid item key={idx} sx={{ flex: 1, minWidth: 0 }}>
//                 <Tooltip
//                   title={item.tooltip}
//                   arrow
//                   placement="bottom"
//                   componentsProps={{
//                     tooltip: {
//                       sx: {
//                         bgcolor: "#0f172a",
//                         color: "#f8fafc",
//                         fontFamily: "Montserrat",
//                         fontSize: "0.85rem",
//                         maxWidth: 340,
//                         p: 1.25,
//                         borderRadius: 2,
//                         boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
//                       },
//                     },
//                   }}
//                 >
//                   <Box
//                     onClick={() => handleOpen(item)}
//                     sx={{
//                       p: 1.2,
//                       borderRadius: 3,
//                       height: "100%",
//                       minHeight: 140,
//                       bgcolor: bgColor,
//                       borderLeft: `6px solid ${borderColor}`,
//                       position: "relative",
//                       overflow: "hidden",
//                       cursor: "pointer",
//                       display: "flex",
//                       flexDirection: "column",
//                       justifyContent: "space-between",
//                       transition: "transform 0.18s ease, box-shadow 0.18s ease",
//                       "&:hover": {
//                         border: `0.5px solid ${borderColor}`,
//                         borderLeft: `6px solid ${borderColor}`,
//                         boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
//                       },
//                     }}
//                   >
//                     <Box sx={{ position: "relative", zIndex: 1 }}>
//                       <Box
//                         sx={{
//                           display: "flex",
//                           justifyContent: "space-between",
//                           alignItems: "flex-start",
//                         }}
//                       >
//                         <Typography
//                           variant="body1"
//                           sx={{
//                             fontFamily: "Montserrat",
//                             color:
//                               item.variant === "orange" ? "#ffffff" : "#cbd5e1",
//                             fontSize: "0.9rem",
//                             fontWeight: 600,
//                           }}
//                         >
//                           {item.title}
//                         </Typography>
//                         <Box
//                           sx={{
//                             p: 0.8,
//                             borderRadius: "50%",
//                             bgcolor: iconBg,
//                             color: iconColor,
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             width: 38,
//                             height: 38,
//                           }}
//                         >
//                           <IconComp
//                             size={18}
//                             strokeWidth={2}
//                             color={iconColor}
//                           />
//                         </Box>
//                       </Box>

//                       <Typography
//                         variant="h4"
//                         component="div"
//                         sx={{
//                           fontFamily: "Montserrat",
//                           fontSize: { xs: "1rem", sm: "1.25rem", md: "1.5rem" },
//                           lineHeight: 1,
//                           my: 2,
//                           color:
//                             item.variant === "orange" ? "#ffffff" : "#f8fafc",
//                           fontWeight: 800,
//                           letterSpacing: "1px",
//                           overflow: "hidden",
//                           whiteSpace: "nowrap",
//                           textOverflow: "ellipsis",
//                         }}
//                       >
//                         {item.value}
//                       </Typography>

//                       <Box
//                         sx={{ display: "flex", alignItems: "center", gap: 0.8 }}
//                       >
//                         {!item.noArrow && (
//                           <Box
//                             sx={{
//                               color: valueColor,
//                               display: "flex",
//                               alignItems: "center",
//                             }}
//                           >
//                             {item.isPositive ? "▲" : "▼"}
//                           </Box>
//                         )}
//                         <Typography
//                           variant="subtitle2"
//                           sx={{ fontWeight: 700, color: valueColor }}
//                         >
//                           {item.changeValue}
//                         </Typography>
//                         {item.changeLabel && (
//                           <Typography
//                             variant="caption"
//                             sx={{ color: "#ffffff", ml: 0.5 }}
//                           >
//                             {item.changeLabel}
//                           </Typography>
//                         )}
//                       </Box>
//                     </Box>
//                   </Box>
//                 </Tooltip>
//               </Grid>
//             );
//           })}
//         </Grid>
//       </Box>

//       <DrillDownModal
//         open={modalOpen}
//         onOpenChange={setModalOpen}
//         data={selectedData}
//         icon={modalIcon}
//       />
//     </>
//   );
// };

// export default KPISummaryCards;

// *************************Chnage Avg changes card************************************************

import { useState } from "react";
import { useSelector } from "react-redux";
import { Grid, Box, Typography, Tooltip } from "@mui/material";
import {
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import DrillDownModal from "../DrillDown/DrillDownModal";
import Loader from "../../Loader/Loader";

const KPISummaryCards = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedData, setSelectedData] = useState(null);
  const [modalIcon, setModalIcon] = useState(null);

  const {
    data: kpiData,
    status,
    error,
  } = useSelector((state) => state.stabilityKPI);
  const { data: bottomBasesData } = useSelector((state) => state.bottomBases);

  const formatNumber = (num) => {
    if (num === null || num === undefined) return "N/A";
    return num.toLocaleString();
  };

  // ── Derive Top 5 Contributing Bases from bottomBases API data ─────────────
  const top5Bases = Array.isArray(bottomBasesData)
    ? [...bottomBasesData]
        .sort(
          (a, b) =>
            (b.BaseStability?.[0]?.disruptionCount ?? 0) -
            (a.BaseStability?.[0]?.disruptionCount ?? 0),
        )
        .slice(0, 5)
        .map((item, i) => {
          const disruptions = item.BaseStability?.[0]?.disruptionCount ?? 0;
          const totalDisruptions = Array.isArray(bottomBasesData)
            ? bottomBasesData.reduce(
                (sum, b) => sum + (b.BaseStability?.[0]?.disruptionCount ?? 0),
                0,
              )
            : 1;
          const pct =
            totalDisruptions > 0
              ? ((disruptions / totalDisruptions) * 100).toFixed(2)
              : "0.0";
          return {
            rank: i + 1,
            name: item.Base,
            value: formatNumber(disruptions),
            subLabel: `${pct}% of total`,
          };
        })
    : [];

  const handleOpen = (item) => {
    // ── Crew Stability card has no drilldown ──────────────────────────────
    if (item.isCrewStability) return;

    const config = drillDownConfigs[item.title];
    if (!config) return;
    setSelectedData(config);
    setModalIcon(<item.icon size={28} color="#ffffff" strokeWidth={2.25} />);
    setModalOpen(true);
  };

  const kpis = [
    {
      title: "Roster Stability",
      value: kpiData[0]?.RosterStabilityPercentage
        ? `${kpiData[0]?.RosterStabilityPercentage} %`
        : "N/A",
      changeValue: `${(kpiData[0]?.RosterStabilityPercentage - kpiData[0]?.PrevRosterStabilityPercentage).toFixed(2)}%`,
      changeLabel: "vs prev period",
      isPositive:
        kpiData[0]?.RosterStabilityPercentage >
        kpiData[0]?.PrevRosterStabilityPercentage
          ? "true"
          : "false",
      variant: "orange",
      icon: ShieldCheck,
      tooltip:
        "Percentage of roster activities that remained unchanged from publication to operation. Higher is better.",
    },
    {
      title: "Disrupted Activities",
      value: formatNumber(kpiData[0]?.DisruptedCount),
      changeValue: `${(((kpiData[0]?.PrevDisruptedCount - kpiData[0]?.DisruptedCount) / kpiData[0]?.PrevDisruptedCount) * 100).toFixed(2)}%`,
      changeLabel: "vs prev period",
      isPositive:
        kpiData[0]?.DisruptedCount < kpiData[0]?.PrevDisruptedCount
          ? "true"
          : "false",
      icon: AlertTriangle,
      tooltip:
        "Total number of roster activities that were modified after initial publication.",
    },
    // ── UPDATED CARD: Crew Stability (replaces Avg Changes per Crew) ──────
    {
      title: "Crew Stability",
      isCrewStability: true,
      crewBuckets: [
        {
          label: "> 80%",
          color: "#22c55e",
          count: kpiData[0]?.Above80_Count ?? null,
          pct: kpiData[0]?.Above80_Percentage ?? null,
        },
        {
          label: "60–80%",
          color: "#f97316",
          count: kpiData[0]?.Between60_80_Count ?? null,
          pct: kpiData[0]?.Between60_80_Percentage ?? null,
        },
        {
          label: "< 60%",
          color: "#ef4444",
          count: kpiData[0]?.Below60_Count ?? null,
          pct: kpiData[0]?.Below60_Percentage ?? null,
        },
      ],
      isPositive: "true",
      icon: RefreshCw,
      tooltip:
        "Distribution of crew members by roster stability percentage band.",
    },
    // ─────────────────────────────────────────────────────────────────────
    {
      title: "MoM Stability Change",
      value: kpiData[0]?.MomStabilityChange
        ? `${kpiData[0]?.MomStabilityChange.toFixed(2)} %`
        : "0%",
      changeValue:
        kpiData[0]?.RosterStabilityPercentage >
        kpiData[0]?.PrevRosterStabilityPercentage
          ? "Improving"
          : "Declining",
      changeLabel: "",
      isPositive:
        kpiData[0]?.RosterStabilityPercentage >
        kpiData[0]?.PrevRosterStabilityPercentage
          ? "true"
          : "false",
      noArrow: true,
      icon:
        kpiData[0]?.RosterStabilityPercentage >
        kpiData[0]?.PrevRosterStabilityPercentage
          ? TrendingUp
          : TrendingDown,
      tooltip:
        "Month-over-month change in overall roster stability percentage.",
    },
  ];

  const drillDownConfigs = {
    "Disrupted Activities": {
      title: "Disrupted Activities",
      currentValue: kpiData[0]?.DisruptedCount
        ? formatNumber(kpiData[0]?.DisruptedCount)
        : "N/A",
      unit: "",
      subtitle: "Total number of roster activities modified after publication",
      iconColor: "#22c55eb4",
      formula: {
        operator: "add",
        components: [
          {
            label: "Time Changes",
            value: kpiData[0]?.TimeChanges
              ? formatNumber(kpiData[0]?.TimeChanges)
              : "N/A",
          },
          {
            label: "Base Changes",
            value: kpiData[0]?.BaseReassignment
              ? formatNumber(kpiData[0]?.BaseReassignment)
              : "N/A",
          },
          {
            label: "Other Duty",
            value: kpiData[0]?.OtherDuty
              ? formatNumber(kpiData[0]?.OtherDuty)
              : "N/A",
          },
        ],
        result: kpiData[0]
          ? formatNumber(
              kpiData[0]?.TimeChanges +
                kpiData[0]?.BaseReassignment +
                kpiData[0]?.OtherDuty,
            )
          : 0,
        resultHighlight: true,
      },
      breakdowns: [
        {
          title: "By Category",
          items: [
            {
              label: "Time Changes",
              value: kpiData[0]?.TimeChanges
                ? formatNumber(kpiData[0]?.TimeChanges)
                : "N/A",
              percentage: kpiData[0]?.DisruptedCount
                ? (
                    (kpiData[0]?.TimeChanges / kpiData[0]?.DisruptedCount) *
                    100
                  ).toFixed(1)
                : 0,
              color: "#f97316",
            },
            {
              label: "Base Reassignment",
              value: kpiData[0]?.BaseReassignment
                ? formatNumber(kpiData[0]?.BaseReassignment)
                : "N/A",
              percentage: kpiData[0]?.DisruptedCount
                ? (
                    (kpiData[0]?.BaseReassignment /
                      kpiData[0]?.DisruptedCount) *
                    100
                  ).toFixed(1)
                : 0,
              color: "#3b82f6",
            },
            {
              label: "Other Duty",
              value: kpiData[0]?.OtherDuty
                ? formatNumber(kpiData[0]?.OtherDuty)
                : "N/A",
              percentage: kpiData[0]?.DisruptedCount
                ? (
                    (kpiData[0]?.OtherDuty / kpiData[0]?.DisruptedCount) *
                    100
                  ).toFixed(1)
                : 0,
              color: "#a855f7",
            },
          ],
        },
      ],
      contributors: {
        title: "Top 5 Bases by Disruption Count",
        items:
          top5Bases.length > 0
            ? top5Bases
            : [{ rank: 1, name: "No data", value: "—", subLabel: "" }],
      },
    },

    "Roster Stability": {
      title: "Roster Stability",
      currentValue: kpiData[0]?.RosterStabilityPercentage
        ? `${kpiData[0]?.RosterStabilityPercentage}`
        : "N/A",
      unit: "%",
      subtitle:
        "Percentage of roster activities unchanged from publication to operation",
      iconColor: "#f97416c4",
      formula: {
        operator: "subtract",
        components: [
          {
            label: "100",
            value: "100",
          },
          {
            label: "(∑ Disrupted Days / (No of Crew × Calendar Days)) * 100",
            value:
              kpiData[0]?.DisruptedCount &&
              kpiData[0]?.ActiveCrew &&
              kpiData[0]?.CalendarDays
                ? `(${formatNumber(kpiData[0]?.DisruptedCount)} / (${formatNumber(kpiData[0]?.ActiveCrew)} × ${kpiData[0]?.CalendarDays})) * 100`
                : "N/A",
          },
        ],
        result:
          kpiData[0]?.DisruptedCount &&
          kpiData[0]?.ActiveCrew &&
          kpiData[0]?.CalendarDays
            ? `${(100 - (kpiData[0]?.DisruptedCount / (kpiData[0]?.ActiveCrew * kpiData[0]?.CalendarDays)) * 100).toFixed(2)}%`
            : "N/A",
      },
      breakdowns: [
        {
          title: "By Disruption Type",
          items: [
            {
              label: "Time Changes",
              value: kpiData[0]?.TimeChanges
                ? formatNumber(kpiData[0]?.TimeChanges)
                : "N/A",
              percentage: kpiData[0]?.DisruptedCount
                ? (
                    (kpiData[0]?.TimeChanges / kpiData[0]?.DisruptedCount) *
                    100
                  ).toFixed(1)
                : "N/A",
              color: "#f97316",
            },
            {
              label: "Base Reassignment",
              value: kpiData[0]?.BaseReassignment
                ? formatNumber(kpiData[0]?.BaseReassignment)
                : "N/A",
              percentage: kpiData[0]?.DisruptedCount
                ? (
                    (kpiData[0]?.BaseReassignment /
                      kpiData[0]?.DisruptedCount) *
                    100
                  ).toFixed(1)
                : "N/A",
              color: "#3b82f6",
            },
            {
              label: "Other Duty",
              value: kpiData[0]?.OtherDuty
                ? formatNumber(kpiData[0]?.OtherDuty)
                : "N/A",
              percentage: kpiData[0]?.DisruptedCount
                ? (
                    (kpiData[0]?.OtherDuty / kpiData[0]?.DisruptedCount) *
                    100
                  ).toFixed(1)
                : "N/A",
              color: "#a855f7",
            },
          ],
        },
        {
          title: "By Crew Type",
          items: [
            {
              label: "Cockpit Crew Stability",
              value: kpiData[0]?.CockpitCrew
                ? `${kpiData[0]?.CockpitCrew.toFixed(2)}%`
                : "N/A",
            },
            {
              label: "Cabin Crew Stability",
              value: kpiData[0]?.CabinCrew
                ? `${kpiData[0]?.CabinCrew.toFixed(2)}%`
                : "N/A",
            },
          ],
        },
      ],
      contributors: {
        title: "Top 5 Contributing Bases",
        items:
          top5Bases.length > 0
            ? top5Bases
            : [{ rank: 1, name: "No data", value: "—", subLabel: "" }],
      },
      rawData: {
        title: "View Raw Activity Data",
        headers: ["Base", "Disrupted", "Stability"],
        rows: Array.isArray(bottomBasesData)
          ? bottomBasesData.map((b) => [
              b.Base,
              formatNumber(b.BaseStability?.[0]?.disruptionCount ?? 0),
              `${b.BaseStability?.[0]?.stabilityPercentage ?? "—"}%`,
            ])
          : [],
      },
    },

    "MoM Stability Change": {
      title: "MoM Stability Change",
      currentValue: kpiData[0]?.MomStabilityChange
        ? `${kpiData[0]?.MomStabilityChange.toFixed(2)}`
        : "N/A",
      unit: "%",
      subtitle: "Change in overall roster stability compared to previous month",
      iconColor: "#22c55ec0",
      formula: {
        operator: "subtract",
        components: [
          {
            label: "Current Month",
            value: kpiData[0]?.RosterStabilityPercentage
              ? `${kpiData[0]?.RosterStabilityPercentage}%`
              : "N/A",
          },
          {
            label: "Previous Month",
            value: kpiData[0]?.PrevRosterStabilityPercentage
              ? `${kpiData[0]?.PrevRosterStabilityPercentage}%`
              : "N/A",
          },
        ],
        result:
          kpiData[0]?.RosterStabilityPercentage -
          kpiData[0]?.PrevRosterStabilityPercentage
            ? `${(kpiData[0]?.RosterStabilityPercentage - kpiData[0]?.PrevRosterStabilityPercentage).toFixed(2)}%`
            : "N/A",
      },
      // breakdowns: [
      //   {
      //     title: "Weekly Trend (Current Month)",
      //     items: [
      //       {
      //         label: "Week 1",
      //         value: kpiData[0]?.Week1Percentage
      //           ? `${kpiData[0]?.Week1Percentage}%`
      //           : "N/A",
      //       },
      //       {
      //         label: "Week 2",
      //         value: kpiData[0]?.Week2Percentage
      //           ? `${kpiData[0]?.Week2Percentage}%`
      //           : "N/A",
      //       },
      //       {
      //         label: "Week 3",
      //         value: kpiData[0]?.Week3Percentage
      //           ? `${kpiData[0]?.Week3Percentage}%`
      //           : "N/A",
      //       },
      //       {
      //         label: "Week 4",
      //         value: kpiData[0]?.Week4Percentage
      //           ? `${kpiData[0]?.Week4Percentage}%`
      //           : "N/A",
      //       },
      //     ],
      //   },
      // ],
      keyDrivers: [
        { label: "Reduced Sick Leave", value: "-18%", trend: "up" },
        { label: "Better Crew Planning", value: "+12%", trend: "up" },
        { label: "Weather Improvements", value: "+8%", trend: "up" },
      ],
    },
  };

  if (status === "loading") return <Loader />;

  if (status === "failed") {
    console.error("KPI API Error:", error?.message || "Unknown error");
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 140,
          width: "100%",
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 48,
            height: 48,
            borderRadius: "50%",
            bgcolor: "rgba(239,68,68,0.1)",
          }}
        >
          <AlertTriangle size={24} color="#ef4444" />
        </Box>
        <Typography
          sx={{
            color: "#f8fafc",
            fontFamily: "Montserrat",
            fontWeight: 700,
            fontSize: "0.95rem",
          }}
        >
          Unable to load KPI data
        </Typography>
        <Typography
          sx={{
            color: "#94a3b8",
            fontFamily: "Montserrat",
            fontSize: "0.8rem",
            textAlign: "center",
          }}
        >
          Something went wrong. Please try refreshing the page.
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ overflowX: "auto", width: "100%" }}>
        <Grid
          container
          spacing={2}
          wrap="nowrap"
          sx={{ width: "100%", minWidth: "800px" }}
        >
          {kpis.map((item, idx) => {
            const borderColor =
              item.variant === "orange"
                ? "#f97316"
                : item.isPositive === "true"
                  ? "green"
                  : "green";
            // : "#ef4444";
            const bgColor = item.variant === "orange" ? "#f97316" : "#0f172a";
            const IconComp = item.icon;
            const iconBg =
              item.variant === "orange"
                ? "rgba(255,255,255,0.12)"
                : "rgba(255,255,255,0.04)";
            const iconColor =
              item.variant === "orange" ? "#ffffff" : borderColor;

            return (
              <Grid item key={idx} sx={{ flex: 1, minWidth: 0 }}>
                <Tooltip
                  title={item.tooltip}
                  arrow
                  placement="bottom"
                  componentsProps={{
                    tooltip: {
                      sx: {
                        bgcolor: "#0f172a",
                        color: "#f8fafc",
                        fontFamily: "Montserrat",
                        fontSize: "0.85rem",
                        maxWidth: 340,
                        p: 1.25,
                        borderRadius: 2,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
                      },
                    },
                  }}
                >
                  <Box
                    onClick={() => handleOpen(item)}
                    sx={{
                      p: 1.2,
                      borderRadius: 3,
                      height: "100%",
                      minHeight: 140,
                      bgcolor: bgColor,
                      borderLeft: `6px solid ${borderColor}`,
                      position: "relative",
                      overflow: "hidden",
                      // ── no pointer cursor for Crew Stability ──────────
                      cursor: item.isCrewStability ? "default" : "pointer",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      transition: "transform 0.18s ease, box-shadow 0.18s ease",
                      "&:hover": item.isCrewStability
                        ? {}
                        : {
                            border: `0.5px solid ${borderColor}`,
                            borderLeft: `6px solid ${borderColor}`,
                            boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
                          },
                    }}
                  >
                    <Box sx={{ position: "relative", zIndex: 1 }}>
                      {/* ── Card header: title + icon ───────────────── */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          mb: 1.5,
                        }}
                      >
                        <Typography
                          variant="body1"
                          sx={{
                            fontFamily: "Montserrat",
                            color:
                              item.variant === "orange" ? "#ffffff" : "#cbd5e1",
                            fontSize: "0.9rem",
                            fontWeight: 600,
                          }}
                        >
                          {item.title}
                        </Typography>
                        <Box
                          sx={{
                            p: 0.8,
                            borderRadius: "50%",
                            bgcolor: iconBg,
                            color: iconColor,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 38,
                            height: 38,
                          }}
                        >
                          <IconComp
                            size={18}
                            strokeWidth={2}
                            color={iconColor}
                          />
                        </Box>
                      </Box>

                      {/* ── Crew Stability: bucket rows ──────────────── */}
                      {item.isCrewStability ? (
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.75,
                          }}
                        >
                          {item.crewBuckets.map((bucket) => (
                            <Box
                              key={bucket.label}
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 1,
                              }}
                            >
                              {/* Colour dot + label */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.6,
                                  minWidth: 60,
                                }}
                              >
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: "50%",
                                    bgcolor: bucket.color,
                                    flexShrink: 0,
                                  }}
                                />
                                <Typography
                                  sx={{
                                    fontFamily: "Montserrat",
                                    fontSize: "0.72rem",
                                    fontWeight: 600,
                                    color: bucket.color,
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {bucket.label}
                                </Typography>
                              </Box>

                              {/* Thin progress bar */}
                              <Box
                                sx={{
                                  flex: 1,
                                  height: 5,
                                  borderRadius: 99,
                                  bgcolor: "rgba(255,255,255,0.07)",
                                  overflow: "hidden",
                                }}
                              >
                                <Box
                                  sx={{
                                    height: "100%",
                                    width:
                                      bucket.pct != null
                                        ? `${bucket.pct}%`
                                        : "0%",
                                    bgcolor: bucket.color,
                                    borderRadius: 99,
                                    transition: "width 0.4s ease",
                                  }}
                                />
                              </Box>

                              {/* % and count */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.5,
                                  minWidth: 80,
                                  justifyContent: "flex-end",
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontFamily: "Montserrat",
                                    fontSize: "0.78rem",
                                    fontWeight: 700,
                                    color: "#f8fafc",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {bucket.pct != null
                                    ? `${bucket.pct}%`
                                    : "N/A"}
                                </Typography>
                                <Typography
                                  sx={{
                                    fontFamily: "Montserrat",
                                    fontSize: "0.68rem",
                                    color: "#94a3b8",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  (
                                  {bucket.count != null
                                    ? formatNumber(bucket.count)
                                    : "N/A"}
                                  )
                                </Typography>
                              </Box>
                            </Box>
                          ))}
                        </Box>
                      ) : (
                        /* ── All other cards: big value ──────────────── */
                        <Typography
                          variant="h4"
                          component="div"
                          sx={{
                            fontFamily: "Montserrat",
                            fontSize: {
                              xs: "1rem",
                              sm: "1.25rem",
                              md: "1.5rem",
                            },
                            lineHeight: 1,
                            my: 2,
                            color:
                              item.variant === "orange" ? "#ffffff" : "#f8fafc",
                            fontWeight: 800,
                            letterSpacing: "1px",
                            overflow: "hidden",
                            whiteSpace: "nowrap",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {item.value}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Tooltip>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      <DrillDownModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        data={selectedData}
        icon={modalIcon}
      />
    </>
  );
};

export default KPISummaryCards;
