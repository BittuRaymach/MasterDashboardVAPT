import { useState } from "react";
import { AlertCircle, ChevronDown, ChevronUp, Users, X } from "lucide-react";
import {
  Box,
  Card,
  CardHeader,
  CardContent,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useSelector } from "react-redux";

const colors = {
  bgMain: "#0B111E",
  textPrimary: "#f8fafcb9",
  textSecondary: "#7588A3",
  bgHover: "#1E293B",
  bgSelected: "#334155",
  border: "#334155",
};

const getStabilityStyle = (value) => {
  const v = parseFloat(value);

  if (v >= 75) return { bg: "#064E3B", color: "#6EE7B7" }; // green
  if (v >= 50) return { bg: "#7C2D12", color: "#FDBA74" }; // yellow
  return { bg: "#7F1D1D", color: "#FCA5A5" }; // red
};

const getDisruptionChipStyle = (type) => {
  if (type === "Base") return { bg: "#312E81", color: "#A5B4FC" };
  if (type === "Duty") return { bg: "#1E40AF", color: "#93C5FD" };
  if (type === "Time") return { bg: "#7C2D12", color: "#FDBA74" };
  return { bg: "#374151", color: "#D1D5DB" };
};

// Skeleton loader
const TableSkeleton = () => (
  <Card
    sx={{
      bgcolor: colors.bgMain,
      border: `1px solid ${colors.border}`,
      borderRadius: 2,
    }}
  >
    <CardHeader
      avatar={
        <Skeleton
          variant="circular"
          width={20}
          height={20}
          sx={{ bgcolor: "#334155" }}
        />
      }
      title={
        <Skeleton variant="text" width="40%" sx={{ bgcolor: "#334155" }} />
      }
      subheader={
        <Skeleton variant="text" width="65%" sx={{ bgcolor: "#2a3a52" }} />
      }
      sx={{ bgcolor: colors.bgMain }}
    />
    <CardContent sx={{ p: 0 }}>
      {[...Array(5)].map((_, i) => (
        <Box
          key={i}
          sx={{
            display: "flex",
            gap: 2,
            px: 2,
            py: 1.2,
            borderTop: `1px solid ${colors.border}`,
          }}
        >
          <Skeleton variant="text" width={24} sx={{ bgcolor: "#2a3a52" }} />
          <Skeleton variant="text" width="45%" sx={{ bgcolor: "#334155" }} />
          <Skeleton
            variant="rounded"
            width={70}
            height={22}
            sx={{ bgcolor: "#2a3a52", ml: "auto" }}
          />
          <Skeleton variant="text" width={40} sx={{ bgcolor: "#2a3a52" }} />
        </Box>
      ))}
    </CardContent>
  </Card>
);

// Crew detail dialog
const CrewDetailDialog = ({ crew, onClose }) => {
  if (!crew) return null;
  const stabilityStyle = getStabilityStyle(crew.StabilityPercentage);

  return (
    <Dialog
      open={!!crew}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          bgcolor: colors.bgMain,
          color: colors.textPrimary,
          border: `1px solid ${colors.border}`,
        },
      }}
    >
      <DialogTitle
        sx={{
          p: 3,
          pb: 2,
          borderBottom: `1px solid ${colors.border}`,
          position: "relative",
          bgcolor: colors.bgMain,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, pr: 5 }}>
          <Box
            sx={{
              bgcolor: "#321604",
              borderRadius: "10px",
              p: 1.2,
              lineHeight: 0,
            }}
          >
            <Users size={22} color="#f59e0b" />
          </Box>
          <Box>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              fontFamily="Montserrat"
            >
              {crew.ID} — {crew.Name}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: colors.textSecondary, fontFamily: "Montserrat" }}
            >
              Crew Member Details & Disruption History
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 16,
            top: 16,
            color: "#94A3B8",
            p: 0.6,
            border: "2px solid #f59e0b",
            borderRadius: 9,
            "&:hover": { bgcolor: "rgba(245,158,11,0.12)", color: "#f59e0b" },
          }}
        >
          <X size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          maxHeight: "75vh",
          overflowY: "auto",
          p: 3,
          bgcolor: colors.bgMain,
          borderColor: colors.border,
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {/* Summary cards */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" },
              gap: 2,
            }}
          >
            {[
              {
                label: "Base",
                value: crew.DayWiseDisruptions?.[0]?.base ?? "—",
              },
              {
                label: "Rank",
                value: crew.DayWiseDisruptions?.[0]?.rank ?? "—",
              },
              {
                label: "Crew Type",
                value: crew.DayWiseDisruptions?.[0]?.crewType ?? "—",
              },
              {
                label: "Stability",
                value: `${parseFloat(crew.StabilityPercentage).toFixed(1)}%`,
                style: stabilityStyle,
              },
            ].map((item) => (
              <Paper
                key={item.label}
                variant="outlined"
                sx={{
                  p: 2.5,
                  textAlign: "center",
                  borderRadius: 2,
                  bgcolor: "#0F1729",
                  borderColor: colors.border,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ color: colors.textSecondary, fontFamily: "Montserrat" }}
                  gutterBottom
                >
                  {item.label}
                </Typography>
                <Chip
                  label={item.value}
                  size="medium"
                  sx={{
                    bgcolor: item.style ? item.style.bg : "#0F1729",
                    color: item.style ? item.style.color : colors.textPrimary,
                    fontSize: "1rem",
                    fontFamily: "Montserrat",
                    fontWeight: 600,
                    px: 1,
                  }}
                />
              </Paper>
            ))}
          </Box>

          {/* Stats row */}
          <Box sx={{ display: "flex", gap: 2 }}>
            {[
              {
                label: "Total Disruptions",
                value: crew.TotalDisruptions,
                color: "#FCA5A5",
              },
              {
                label: "Planned Days",
                value: crew.CalendarDays,
                color: "#93C5FD",
              },
            ].map((s) => (
              <Box
                key={s.label}
                sx={{
                  flex: 1,
                  bgcolor: "#0F1729",
                  borderRadius: 2,
                  p: 2,
                  borderLeft: `3px solid ${s.color}`,
                }}
              >
                <Typography
                  sx={{
                    color: s.color,
                    fontFamily: "Montserrat",
                    fontWeight: 700,
                    fontSize: "1.4rem",
                  }}
                >
                  {s.value}
                </Typography>
                <Typography
                  sx={{
                    color: colors.textSecondary,
                    fontFamily: "Montserrat",
                    fontSize: "0.75rem",
                  }}
                >
                  {s.label}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Disruption history table */}
          <Box>
            <Typography
              variant="subtitle1"
              fontWeight={600}
              gutterBottom
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                color: colors.textPrimary,
                fontFamily: "Montserrat",
              }}
            >
              <AlertCircle size={16} color="#f59e0b" />
              Disruption History
            </Typography>
            <TableContainer
              component={Paper}
              variant="outlined"
              sx={{
                borderRadius: 2,
                bgcolor: colors.bgMain,
                borderColor: colors.border,
              }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: colors.bgHover }}>
                    {["Date", "Type", "Base", "Rank", "Changes"].map((h) => (
                      <TableCell
                        key={h}
                        sx={{
                          color: colors.textSecondary,
                          fontFamily: "Montserrat",
                        }}
                      >
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(crew.DayWiseDisruptions || []).map((d, i) => {
                    const chipStyle = getDisruptionChipStyle(d.type);
                    return (
                      <TableRow
                        key={i}
                        hover
                        sx={{ "&:hover": { bgcolor: colors.bgSelected } }}
                      >
                        <TableCell
                          sx={{
                            color: colors.textPrimary,
                            fontFamily: "Montserrat",
                          }}
                        >
                          {d.date}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={d.type}
                            size="small"
                            sx={{
                              bgcolor: chipStyle.bg,
                              color: chipStyle.color,
                              fontFamily: "Montserrat",
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>
                        <TableCell
                          sx={{
                            color: colors.textPrimary,
                            fontFamily: "Montserrat",
                          }}
                        >
                          {d.base}
                        </TableCell>
                        <TableCell
                          sx={{
                            color: colors.textPrimary,
                            fontFamily: "Montserrat",
                          }}
                        >
                          {d.rank}
                        </TableCell>
                        <TableCell
                          sx={{
                            color: colors.textSecondary,
                            fontFamily: "Montserrat",
                            fontSize: "0.82rem",
                          }}
                        >
                          {d.changes}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

// ─── Main Component ────────────────────────────────────────────────
const BottomCrewsTable = () => {
  const [sortKey, setSortKey] = useState("stability");
  const [sortDir, setSortDir] = useState("desc"); // ✅ FIXED: desc = highest stability first
  const [selectedCrew, setSelectedCrew] = useState(null);

  const { data: rawData, status } = useSelector((state) => state.bottomCrews);
  const isLoading = status === "loading";

  console.log("rawData", rawData);

  const rows = Array.isArray(rawData)
    ? rawData.map((item) => ({
        name: item.Name,
        id: item.ID,
        stability: parseFloat(item.StabilityPercentage),
        disruptions: item.TotalDisruptions,
        _raw: item,
      }))
    : [];

  const sortedRows = [...rows].sort((a, b) => {
    const va = a[sortKey] ?? 0;
    const vb = b[sortKey] ?? 0;
    return sortDir === "asc" ? va - vb : vb - va;
  });

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    } // ✅ FIXED: new column also starts desc
  };

  const SortIcon = ({ col }) =>
    sortKey === col ? (
      sortDir === "asc" ? (
        <ChevronUp size={13} />
      ) : (
        <ChevronDown size={13} />
      )
    ) : null;

  if (isLoading) return <TableSkeleton />;

  return (
    <>
      <Card
        variant="outlined"
        sx={{
          borderRadius: 2,
          bgcolor: colors.bgMain,
          borderColor: colors.border,
          color: colors.textPrimary,
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <CardHeader
          avatar={<AlertCircle size={20} color="#f59e0b" />}
          title="Bottom 10 Crew"
          subheader="Individual crew stability scores • Click row for details"
          titleTypographyProps={{
            variant: "subtitle1",
            fontWeight: 600,
            fontFamily: "Montserrat",
            color: colors.textPrimary,
          }}
          subheaderTypographyProps={{
            fontFamily: "Montserrat",
            color: colors.textSecondary,
            fontSize: "0.8rem",
          }}
          sx={{ bgcolor: colors.bgMain }}
        />
        <TableContainer sx={{ bgcolor: colors.bgMain, flexGrow: 1 }}>
          <Table size="small" sx={{ height: "100%" }}>
            <TableHead>
              <TableRow sx={{ bgcolor: colors.bgHover }}>
                {["#", "Crew Name", "Stability", "Disruptions"].map((h, i) => (
                  <TableCell
                    key={h}
                    onClick={
                      i > 1
                        ? () =>
                            toggleSort(i === 2 ? "stability" : "disruptions")
                        : undefined
                    }
                    sx={{
                      color: i > 1 ? colors.textPrimary : colors.textSecondary,
                      fontFamily: "Montserrat",
                      cursor: i > 1 ? "pointer" : "default",
                      userSelect: "none",
                      width: i === 0 ? 40 : undefined,
                    }}
                  >
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      {h}
                      {i === 2 && <SortIcon col="stability" />}
                      {i === 3 && <SortIcon col="disruptions" />}
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    sx={{
                      textAlign: "center",
                      color: colors.textSecondary,
                      fontFamily: "Montserrat",
                      py: 5,
                    }}
                  >
                    No data available
                  </TableCell>
                </TableRow>
              ) : (
                sortedRows.map((row, i) => {
                  const style = getStabilityStyle(row.stability);
                  return (
                    <TableRow
                      key={row.id}
                      hover
                      onClick={() => setSelectedCrew(row._raw)}
                      sx={{
                        cursor: "pointer",
                        "&:hover": { bgcolor: colors.bgSelected },
                        bgcolor: colors.bgMain,
                      }}
                    >
                      <TableCell
                        sx={{
                          color: colors.textSecondary,
                          fontFamily: "Montserrat",
                          fontWeight: 500,
                        }}
                      >
                        {i + 1}
                      </TableCell>
                      <TableCell
                        sx={{
                          color: colors.textPrimary,
                          fontFamily: "Montserrat",
                          fontWeight: 500,
                        }}
                      >
                        <Box>
                          <Box>{row.name}</Box>
                          <Box
                            sx={{
                              color: colors.textSecondary,
                              fontSize: "0.75rem",
                            }}
                          >
                            {row.id}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={`${row.stability.toFixed(1)}%`}
                          sx={{
                            bgcolor: style.bg,
                            color: style.color,
                            fontWeight: 600,
                            fontFamily: "Montserrat",
                          }}
                        />
                      </TableCell>
                      <TableCell
                        sx={{
                          color: colors.textPrimary,
                          fontFamily: "Montserrat",
                        }}
                      >
                        {row.disruptions}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <CrewDetailDialog
        crew={selectedCrew}
        onClose={() => setSelectedCrew(null)}
      />
    </>
  );
};

export default BottomCrewsTable;
