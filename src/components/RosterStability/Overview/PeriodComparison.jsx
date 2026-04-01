import { useMemo, useState } from "react";
import { Box, Typography, Paper, Chip, Skeleton } from "@mui/material";
import { TrendingUp, TrendingDown } from "@mui/icons-material";
import { Scale, Calendar } from "lucide-react";
import DrillDownModal from "../DrillDown/DrillDownModal";
import { useSelector } from "react-redux";

const montserrat = "Montserrat, sans-serif";

const formatMonthYear = (my) => {
  if (!my) return "";
  const [year, month] = my.split("-");
  const names = [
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
  return `${names[parseInt(month, 10) - 1]} ${year.slice(2)}`;
};

const PeriodComparison = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPeriodData, setSelectedPeriodData] = useState(null);

  const { data: stabilityTrendData, status } = useSelector(
    (state) => state.stabilityTrend,
  );

  // ── Derive the 3 period rows from API data ────────────────────────────────
  const periods = useMemo(() => {
    if (!Array.isArray(stabilityTrendData) || stabilityTrendData.length === 0)
      return [];

    // Sort ascending by MonthYear to be safe
    const sorted = [...stabilityTrendData].sort((a, b) =>
      a.MonthYear.localeCompare(b.MonthYear),
    );

    const current = sorted[sorted.length - 1]; // latest month
    const previous = sorted[sorted.length - 2]; // one month before
    // Same period last year: find entry whose MonthYear is exactly 12 months back
    const [cy, cm] = current.MonthYear.split("-").map(Number);
    const lyYear = cy - 1;
    const lyMonth = cm;
    const lyKey = `${lyYear}-${String(lyMonth).padStart(2, "0")}`;

    // try exact match, fall back to first entry
    const lastYear = sorted.find((d) => d.MonthYear === lyKey) || sorted[0];

    const make = (record, label, active) => ({
      label,
      monthYear: record.MonthYear,
      stability: record.RosterStabilityPercentage,
      disruptions: record.DisruptedCount,
      changes: record.AvgCrewChanges,
      totalActivities: record.TotalActivities,
      week1: record.Week1Percentage,
      week2: record.Week2Percentage,
      week3: record.Week3Percentage,
      week4: record.Week4Percentage,
      disruptionTypes: record.DisruptionType || [],
      fleet: record.Fleet || [],
      yoy: record.YearOnYearComparison || [],
      active,
    });

    return [
      make(
        current,
        `Current Period (${formatMonthYear(current.MonthYear)})`,
        true,
      ),
      make(
        previous,
        `Previous Period (${formatMonthYear(previous.MonthYear)})`,
        false,
      ),
      make(
        lastYear,
        `Current Period Last Year (${formatMonthYear(lastYear.MonthYear)})`,
        false,
      ),
    ];
  }, [stabilityTrendData]);

  const current = periods[0];

  // ── Diff indicator helper ─────────────────────────────────────────────────
  const getDiffIndicator = (currentVal, compareVal, lowerIsBetter = false) => {
    let diff = currentVal - compareVal;
    if (lowerIsBetter) diff = -diff;
    if (Math.abs(diff) < 0.01) return null;
    const isBetter = diff > 0;
    return {
      Icon: isBetter ? TrendingUp : TrendingDown,
      color: isBetter ? "#10b981" : "#ef4444",
      sign: isBetter ? "↑" : "↓",
      absDiff: Math.abs(diff).toFixed(1),
    };
  };

  // ── Build drill-down data from real record ────────────────────────────────
  const getDrillDownData = (period) => ({
    title: period.label,
    subtitle: "Detailed period metrics and week-by-week breakdown",
    currentValue: period.stability.toFixed(1),
    unit: "%",
    breakdowns: [
      {
        title: "Week-by-Week Breakdown",
        items: [
          { label: "Week 1", value: `${period.week1}%` },
          { label: "Week 2", value: `${period.week2}%` },
          { label: "Week 3", value: `${period.week3}%` },
          { label: "Week 4", value: `${period.week4}%` },
        ],
      },
      {
        title: "By Fleet",
        items: period.fleet.map((f) => ({
          label: f.fleetType,
          value: `${f.fleetPercentage}%`,
        })),
      },
      {
        title: "Key Metrics",
        items: [
          {
            label: "Total Activities",
            value: period.totalActivities.toLocaleString(),
          },
          {
            label: "Disrupted Count",
            value: period.disruptions.toLocaleString(),
          },
          { label: "Avg Changes/Crew", value: period.changes.toString() },
        ],
      },
    ],
    contributors: {
      title: "Disruption Type Breakdown",
      items: period.disruptionTypes.map((d, i) => ({
        rank: i + 1,
        name: d.type,
        value: `${d.count.toLocaleString()} (${d.percentage}%)`,
        subLabel: "",
      })),
    },
  });

  const handlePeriodClick = (period) => {
    setSelectedPeriodData(getDrillDownData(period));
    setModalOpen(true);
  };

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (status === "loading" || periods.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          height: "100%",
          borderRadius: 3,
          bgcolor: "#0B101D",
          fontFamily: montserrat,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
          <Scale size={22} color="#F97015" strokeWidth={2.5} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#F8FAFC" }}>
            Period Comparison
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {[1, 2, 3].map((i) => (
            <Paper
              key={i}
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 3,
                border: "1px solid #1F2937",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Shimmer */}
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(249,115,22,0.05) 50%, transparent 100%)",
                  animation: "shimmer 1.8s infinite",
                  "@keyframes shimmer": {
                    "0%": { transform: "translateX(-100%)" },
                    "100%": { transform: "translateX(100%)" },
                  },
                }}
              />
              <Skeleton
                variant="text"
                width="50%"
                sx={{ bgcolor: "#1e293b", mb: 1.5 }}
              />
              {[1, 2, 3].map((j) => (
                <Box
                  key={j}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Skeleton
                    variant="text"
                    width="35%"
                    sx={{ bgcolor: "#1e293b" }}
                  />
                  <Skeleton
                    variant="text"
                    width="20%"
                    sx={{ bgcolor: "#334155" }}
                  />
                </Box>
              ))}
            </Paper>
          ))}
        </Box>
      </Paper>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          height: "100%",
          borderRadius: 3,
          bgcolor: "#0B101D",
          fontFamily: montserrat,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
          <Scale size={22} color="#F97015" strokeWidth={2.5} />
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: "#F8FAFC", letterSpacing: "-0.01em" }}
          >
            Period Comparison
          </Typography>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {periods.map((period) => {
            const isCurrent = period.active;

            const stabilityDiff = isCurrent
              ? null
              : getDiffIndicator(current.stability, period.stability, false);
            const disruptionsDiff = isCurrent
              ? null
              : getDiffIndicator(current.disruptions, period.disruptions, true);

            return (
              <Paper
                key={period.label}
                variant="outlined"
                onClick={() => handlePeriodClick(period)}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  border: isCurrent ? "1px solid #F97316" : "1px solid #1F2937",
                  bgcolor: isCurrent
                    ? "rgba(249, 115, 22, 0.06)"
                    : "transparent",
                  position: "relative",
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: isCurrent
                      ? "rgba(249, 115, 22, 0.12)"
                      : "rgba(255,255,255,0.03)",
                    borderColor: "#F97316",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                {isCurrent && (
                  <Chip
                    label="Active"
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 12,
                      right: 12,
                      bgcolor: "#F97316",
                      color: "#000",
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      height: 20,
                      "& .MuiChip-label": { px: 1.2 },
                    }}
                  />
                )}

                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: "1.05rem",
                    mb: 1.5,
                    fontFamily: montserrat,
                    color: isCurrent ? "#F97015" : "#94A3B8",
                  }}
                >
                  {period.label}
                </Typography>

                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.1 }}
                >
                  {/* Stability */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#94A3B8",
                        fontWeight: 500,
                        fontFamily: montserrat,
                      }}
                    >
                      Stability
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.95rem",
                          color: "#F8FAFC",
                          fontFamily: montserrat,
                        }}
                      >
                        {period.stability.toFixed(1)}%
                      </Typography>
                      {stabilityDiff && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            color: stabilityDiff.color,
                            fontSize: "0.82rem",
                            fontWeight: 600,
                          }}
                        >
                          <stabilityDiff.Icon fontSize="small" />
                          <span style={{ marginLeft: 3 }}>
                            {stabilityDiff.sign}
                            {stabilityDiff.absDiff}%
                          </span>
                        </Box>
                      )}
                    </Box>
                  </Box>

                  {/* Disruptions */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#94A3B8",
                        fontWeight: 500,
                        fontFamily: montserrat,
                      }}
                    >
                      Disruptions
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.95rem",
                          color: "#F8FAFC",
                          fontFamily: montserrat,
                        }}
                      >
                        {period.disruptions.toLocaleString()}
                      </Typography>
                      {disruptionsDiff && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            color: disruptionsDiff.color,
                            fontSize: "0.82rem",
                            fontWeight: 600,
                          }}
                        >
                          <disruptionsDiff.Icon fontSize="small" />
                          <span style={{ marginLeft: 3 }}>
                            {disruptionsDiff.sign}
                            {disruptionsDiff.absDiff}
                          </span>
                        </Box>
                      )}
                    </Box>
                  </Box>

                  {/* Avg Changes/Crew */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#94A3B8",
                        fontWeight: 500,
                        fontFamily: montserrat,
                      }}
                    >
                      Avg Changes/Crew
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        color: "#F8FAFC",
                        fontFamily: montserrat,
                      }}
                    >
                      {period.changes.toFixed(1)}
                    </Typography>
                  </Box>

                  {/* Total Activities */}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#94A3B8",
                        fontWeight: 500,
                        fontFamily: montserrat,
                      }}
                    >
                      Total Activities
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.95rem",
                        color: "#F8FAFC",
                        fontFamily: montserrat,
                      }}
                    >
                      {period.totalActivities.toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Box>
      </Paper>

      <DrillDownModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        data={selectedPeriodData}
        icon={<Calendar size={24} />}
      />
    </>
  );
};

export default PeriodComparison;
