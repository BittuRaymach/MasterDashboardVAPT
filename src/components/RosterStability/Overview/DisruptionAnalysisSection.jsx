import { useEffect, useRef, useState } from "react";
import {
  Card,
  CardHeader,
  CardContent,
  Grid,
  Box,
  Typography,
  Fade,
  Skeleton,
} from "@mui/material";
import Chart from "react-apexcharts";
import { PieChart } from "lucide-react";
import DrillDownModal from "../DrillDown/DrillDownModal";
import { useFilters } from "../../../Context/FilterContext";
import { useDispatch, useSelector } from "react-redux";
import { fetchDisruptionTypeBreakDown } from "../../../app/features/RosterStability/getDisruptionTypeBreakDownSlice";

/* ─── Animated Skeleton Loader ────────────────────────────────────────────── */
const ChartSkeleton = () => (
  <Card
    sx={{
      bgcolor: "#1e293b",
      border: "1px solid #334155",
      borderRadius: 3,
      overflow: "hidden",
    }}
  >
    <CardHeader
      title={
        <Skeleton
          variant="text"
          width="55%"
          sx={{ bgcolor: "#334155", borderRadius: 1 }}
        />
      }
      subheader={
        <Skeleton
          variant="text"
          width="80%"
          sx={{ bgcolor: "#2a3a52", borderRadius: 1, mt: 0.5 }}
        />
      }
    />
    <CardContent>
      {/* Pulsing chart placeholder */}
      <Box
        sx={{
          height: 280,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Shimmer overlay */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,152,0,0.06) 50%, transparent 100%)",
            animation: "shimmer 1.8s infinite",
            "@keyframes shimmer": {
              "0%": { transform: "translateX(-100%)" },
              "100%": { transform: "translateX(100%)" },
            },
          }}
        />
        <Skeleton
          variant="circular"
          width={180}
          height={180}
          sx={{ bgcolor: "#2a3a52" }}
        />
      </Box>
    </CardContent>
  </Card>
);

// const BarSkeleton = () => (
//   <Card
//     sx={{
//       bgcolor: "#1e293b",
//       border: "1px solid #334155",
//       borderRadius: 3,
//       overflow: "hidden",
//     }}
//   >
//     <CardHeader
//       title={
//         <Skeleton
//           variant="text"
//           width="50%"
//           sx={{ bgcolor: "#334155", borderRadius: 1 }}
//         />
//       }
//       subheader={
//         <Skeleton
//           variant="text"
//           width="85%"
//           sx={{ bgcolor: "#2a3a52", borderRadius: 1, mt: 0.5 }}
//         />
//       }
//     />
//     <CardContent>
//       <Box
//         sx={{
//           height: 265,
//           display: "flex",
//           flexDirection: "column",
//           justifyContent: "center",
//           gap: 3,
//           px: 1,
//           position: "relative",
//           overflow: "hidden",
//         }}
//       >
//         {/* Shimmer overlay */}
//         <Box
//           sx={{
//             position: "absolute",
//             inset: 0,
//             background:
//               "linear-gradient(90deg, transparent 0%, rgba(255,152,0,0.06) 50%, transparent 100%)",
//             animation: "shimmer 1.8s infinite",
//             "@keyframes shimmer": {
//               "0%": { transform: "translateX(-100%)" },
//               "100%": { transform: "translateX(100%)" },
//             },
//           }}
//         />
//         {[70, 45, 30].map((w, i) => (
//           <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 2 }}>
//             <Skeleton
//               variant="text"
//               width={100}
//               sx={{ bgcolor: "#2a3a52", flexShrink: 0 }}
//             />
//             <Skeleton
//               variant="rounded"
//               width={`${w}%`}
//               height={20}
//               sx={{ bgcolor: "#334155", borderRadius: 1 }}
//             />
//           </Box>
//         ))}
//       </Box>
//     </CardContent>
//   </Card>
// );

/* ─── Main Component ──────────────────────────────────────────────────────── */
const DisruptionAnalysisSection = () => {
  const fontFamily = "Montserrat";
  const { appliedFilters } = useFilters();
  const dispatch = useDispatch();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDrillData, setSelectedDrillData] = useState(null);
  const [selectedIcon, setSelectedIcon] = useState(null);

  const requestRef = useRef(null);

  const { data: disruptionTypeBreakDownData, status } = useSelector(
    (state) => state.disruptionTypeBreakDown,
  );

  console.log(disruptionTypeBreakDownData);
  const isLoading = status === "loading";

  // Fetch data when filters change
  useEffect(() => {
    if (requestRef.current) requestRef.current.abort();

    const apiFilters = {
      MonthYear: appliedFilters.monthYear || undefined,
      ...(appliedFilters.crewType?.length > 0 && {
        CrewType: appliedFilters.crewType.join(","),
      }),
      ...(appliedFilters.crewStatus?.length > 0 && {
        CrewStatus: appliedFilters.crewStatus.join(","),
      }),
      ...(appliedFilters.fleet?.length > 0 && {
        FleetType: appliedFilters.fleet.join(","),
      }),
      ...(appliedFilters.base?.length > 0 && {
        Base: appliedFilters.base.join(","),
      }),
      ...(appliedFilters.rank?.length > 0 && {
        Rank: appliedFilters.rank.join(","),
      }),
    };

    const cleanFilters = Object.fromEntries(
      Object.entries(apiFilters).filter(([, v]) => v !== undefined),
    );

    const promise = dispatch(fetchDisruptionTypeBreakDown(cleanFilters));
    requestRef.current = promise;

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

  // ── Derive chart data from API response ──────────────────────────────────
  const apiRecord = Array.isArray(disruptionTypeBreakDownData)
    ? disruptionTypeBreakDownData[0]
    : disruptionTypeBreakDownData;

  const timeBreakdown = parseFloat(apiRecord?.TimeDisruptionTypeBreakDown ?? 0);
  const baseBreakdown = parseFloat(apiRecord?.BaseDisruptionTypeBreakDown ?? 0);
  const dutyBreakdown = parseFloat(apiRecord?.DutyDisruptionTypeBreakDown ?? 0);

  const timeCount = apiRecord?.TimeChanges ?? 0;
  const baseCount = apiRecord?.BaseReassignment ?? 0;
  const dutyCount = apiRecord?.OtherDuty ?? 0;

  const top5Bases = apiRecord?.Top5BaseDisruptions ?? {
    Time: [],
    Base: [],
    Duty: [],
  };
  const mostAffectedCrew = apiRecord?.MostEffectedCrew ?? {
    Time: [],
    Base: [],
    Duty: [],
  };

  // Donut
  const pieLabels = ["Time Changes", "Base Reassignment", "Other Duty"];
  const pieColors = ["#ff9800", "#2196f3", "#9c27b0"];
  const pieSeries = [timeBreakdown, baseBreakdown, dutyBreakdown];

  // Bar – contribution as raw counts for visual weight, labelled as %
  // const barCategories = ["Time Changes", "Base Reassignment", "Other Duty"];
  // const barSeries = [
  //   {
  //     name: "Disruption %",
  //     data: [timeBreakdown, baseBreakdown, dutyBreakdown],
  //   },
  // ];

  // ── Drill-down data builders ──────────────────────────────────────────────
  const getDonutDrillDownData = (typeName, typeValue) => {
    const typeMap = {
      "Time Changes": "Time",
      "Base Reassignment": "Base",
      "Other Duty": "Duty",
    };
    const categoryName = typeMap[typeName] || "Time";

    const currentBases = top5Bases[categoryName] || [];
    const currentCrews = mostAffectedCrew[categoryName] || [];

    const baseItems = currentBases.map((b) => ({
      label: b.baseName,
      value: b.count.toString(),
      percentage: `${b.percentage}%`,
    }));

    const crewItems = currentCrews.slice(0, 5).map((c, i) => ({
      rank: i + 1,
      name: `${c.id} (${c.name})`,
      value: c.count.toString(),
      subLabel: "instances",
    }));

    return {
      title: `${typeName} Breakdown`,
      subtitle: `Detailed analysis of ${typeName.toLowerCase()} disruptions`,
      currentValue: typeValue,
      unit: "%",
      breakdowns: [
        {
          title: "Most Affected Base",
          items:
            baseItems.length > 0
              ? baseItems
              : [{ label: "No data", value: "—", percentage: "—" }],
        },
      ],
      contributors: {
        title: "Most Affected Crew",
        items:
          crewItems.length > 0
            ? crewItems
            : [{ rank: 1, name: "No data", value: "—", subLabel: "" }],
      },
    };
  };

  // const getBarDrillDownData = (contributorType, contributionPercent) => {
  //   const baseItems = top5Bases.map((b) => ({
  //     label: b.baseName,
  //     value: b.count.toString(),
  //     percentage: `${b.percentage}`,
  //   }));

  //   return {
  //     title: `${contributorType} Impact`,
  //     subtitle: "How this factor contributes to roster instability",
  //     currentValue: contributionPercent,
  //     unit: "% contribution",
  //     breakdowns: [
  //       {
  //         title: "Base Distribution",
  //         items:
  //           baseItems.length > 0
  //             ? baseItems
  //             : [{ label: "No data", value: "—", percentage: "—" }],
  //       },
  //     ],
  //     rawData: {
  //       title: "Most Affected Crew",
  //       headers: ["ID", "Name", "Instances"],
  //       rows: mostAffectedCrew.map((c) => [c.id, c.name, c.count]),
  //     },
  //   };
  // };

  // ── Chart options ─────────────────────────────────────────────────────────

  const pieOptions = {
    chart: {
      type: "donut",
      height: 250,
      fontFamily,
      background: "transparent",
      events: {
        dataPointSelection: (_event, _ctx, config) => {
          const idx = config.dataPointIndex;
          setSelectedIcon(<PieChart size={24} />);
          setSelectedDrillData(
            getDonutDrillDownData(pieLabels[idx], pieSeries[idx]),
          );
          setModalOpen(true);
        },
      },
    },
    labels: pieLabels,
    colors: pieColors,
    legend: {
      position: "bottom",
      labels: { colors: "#e0e0e0", fontFamily },
    },
    tooltip: { theme: "dark", style: { fontFamily } },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            name: { color: "#e0e0e0", fontFamily },
            value: {
              color: "#fff",
              fontFamily,
              formatter: (val) => `${parseFloat(val).toFixed(1)}%`,
            },
            total: {
              show: true,
              color: "#fff",
              label: "Total",
              fontFamily,
              formatter: () => "100%",
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: true,
      style: { colors: ["#fff"], fontFamily },
      formatter: (val) => `${parseFloat(val).toFixed(1)}%`,
    },
  };

  // const barOptions = {
  //   chart: {
  //     type: "bar",
  //     height: 280,
  //     toolbar: { show: false },
  //     fontFamily,
  //     background: "transparent",
  //     events: {
  //       dataPointSelection: (_event, _ctx, config) => {
  //         const idx = config.dataPointIndex;
  //         setSelectedIcon(<ChartNoAxesColumn size={24} />);
  //         setSelectedDrillData(
  //           getBarDrillDownData(barCategories[idx], barSeries[0].data[idx]),
  //         );
  //         setModalOpen(true);
  //       },
  //     },
  //   },
  //   plotOptions: {
  //     bar: {
  //       horizontal: true,
  //       borderRadius: 4,
  //       distributed: false,
  //       barHeight: "50%",
  //     },
  //   },
  //   colors: ["#ff9800"],
  //   xaxis: {
  //     categories: barCategories,
  //     labels: {
  //       style: { colors: "#aaa", fontFamily },
  //       formatter: (val) => `${val}%`,
  //     },
  //     axisBorder: { show: false },
  //     axisTicks: { show: false },
  //   },
  //   yaxis: {
  //     labels: { style: { colors: "#e0e0e0", fontFamily } },
  //   },
  //   tooltip: {
  //     theme: "dark",
  //     style: { fontFamily },
  //     y: { formatter: (val) => `${val}%` },
  //   },
  //   grid: {
  //     borderColor: "#334155",
  //     strokeDashArray: 4,
  //   },
  // };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <Fade in timeout={1000}>
        <Box>
          {/* Section header */}
          <Box sx={{ display: "flex", alignItems: "center", my: 3 }}>
            <Box
              sx={{
                width: 4,
                height: 25,
                backgroundColor: "#ff9800",
                borderRadius: 1,
                mr: 1.5,
              }}
            />
            <Typography
              variant="h6"
              sx={{ color: "#fff", fontWeight: 600, fontFamily, lineHeight: 1 }}
            >
              Disruption Analysis
            </Typography>
          </Box>

          <Grid container spacing={2}>
            {/* Donut Chart */}
            <Grid size={{ xs: 12 }}>
              {isLoading ? (
                <ChartSkeleton />
              ) : (
                <Fade in timeout={600}>
                  <Card
                    sx={{
                      bgcolor: "#0B101D",
                      // border: "1px solid #334155",
                      borderRadius: 3,
                      boxShadow:
                        "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      "&:hover": { bgcolor: "#253549" },
                    }}
                  >
                    <CardHeader
                      title="Disruption Type Breakdown"
                      subheader="Distribution of roster changes by category"
                      sx={{
                        "& .MuiCardHeader-title": {
                          color: "#fff",
                          fontFamily,
                          fontSize: "1.1rem",
                        },
                        "& .MuiCardHeader-subheader": {
                          color: "#94a3b8",
                          fontFamily,
                          fontSize: "0.85rem",
                        },
                      }}
                    />
                    <CardContent>
                      <Box
                        sx={{
                          display: "flex",
                          gap: 3,
                          alignItems: "flex-start",
                        }}
                      >
                        {/* //? Left side - Donut Chart */}
                        <Box
                          sx={{
                            flex: 1,
                            minWidth: 250,
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Chart
                            options={pieOptions}
                            series={pieSeries}
                            type="donut"
                            height={280}
                            width="100%"
                          />
                        </Box>

                        {/* //? Right side - Stats Column */}
                        {/* Right side - Stats Column */}
                        <Box
                          sx={{
                            flex: 1,
                            minWidth: 200,
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                            justifyContent: "center",
                          }}
                        >
                          {[
                            {
                              label: "Time Changes",
                              count: timeCount.toLocaleString(),
                              percentage: `${timeBreakdown.toFixed(1)}%`,
                              color: "#ff9800",
                            },
                            {
                              label: "Base Reassignment",
                              count: baseCount.toLocaleString(),
                              percentage: `${baseBreakdown.toFixed(1)}%`,
                              color: "#2196f3",
                            },
                            {
                              label: "Other Duty",
                              count: dutyCount.toLocaleString(),
                              percentage: `${dutyBreakdown.toFixed(1)}%`,
                              color: "#9c27b0",
                            },
                          ].map((s) => (
                            <Box
                              key={s.label}
                              sx={{
                                bgcolor: "#0f172a",
                                borderRadius: 2,
                                pl: 1.5,
                                py: 1.5,
                                borderLeft: `3px solid ${s.color}`,
                                display: "flex",
                                flexDirection: "row", // ✅ row layout
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              {/* Left side: count + label */}
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",
                                }}
                              >
                                <Typography
                                  sx={{
                                    color: s.color,
                                    fontFamily: fontFamily,
                                    fontWeight: 700,
                                    fontSize: "1.1rem",
                                    lineHeight: 1.2,
                                  }}
                                >
                                  {s.count}
                                </Typography>
                                <Typography
                                  sx={{
                                    color: "#94a3b8",
                                    fontFamily: fontFamily,
                                    fontSize: "0.75rem",
                                    marginTop: 0.5,
                                  }}
                                >
                                  {s.label}
                                </Typography>
                              </Box>

                              {/* Right side: percentage */}
                              <Typography
                                sx={{
                                  color: s.color,
                                  fontFamily: fontFamily,
                                  fontWeight: 600,
                                  fontSize: "0.9rem",
                                  marginRight: 1.5,
                                }}
                              >
                                {s.percentage}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Fade>
              )}
            </Grid>

            {/* Bar Chart */}
            {/* <Grid size={{ xs: 12, md: 6 }}>
              {isLoading ? (
                <BarSkeleton />
              ) : (
                <Fade in timeout={800}>
                  <Card
                    sx={{
                      bgcolor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: 3,
                      boxShadow:
                        "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      "&:hover": { bgcolor: "#253549" },
                    }}
                  >
                    <CardHeader
                      title="Instability Contributors"
                      subheader="Which disruption types contribute most to roster instability"
                      sx={{
                        "& .MuiCardHeader-title": {
                          color: "#fff",
                          fontFamily,
                          fontSize: "1.1rem",
                        },
                        "& .MuiCardHeader-subheader": {
                          color: "#94a3b8",
                          fontFamily,
                          fontSize: "0.85rem",
                        },
                      }}
                    />
                    <CardContent>
                      <Chart
                        options={barOptions}
                        series={barSeries}
                        type="bar"
                        height={265}
                      />
                    </CardContent>
                  </Card>
                </Fade>
              )}
            </Grid> */}
          </Grid>
        </Box>
      </Fade>

      <DrillDownModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        data={selectedDrillData}
        icon={selectedIcon}
      />
    </>
  );
};

export default DisruptionAnalysisSection;
