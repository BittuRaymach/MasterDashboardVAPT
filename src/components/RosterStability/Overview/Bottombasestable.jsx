import { useState } from "react";
import { AlertCircle, ChevronDown, ChevronUp, MapPin } from "lucide-react";
import {
  Card,
  CardHeader,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Skeleton,
  Box,
} from "@mui/material";
import { useSelector } from "react-redux";
import DrillDownModal from "../DrillDown/DrillDownModal";

const colors = {
  bgMain: "#0B111E",
  textPrimary: "#f8fafcb9",
  textSecondary: "#7588A3",
  bgHover: "#1E293B",
  bgSelected: "#334155",
  border: "#334155",
};

const getStabilityStyle = (value) => {
  if (value >= 76) return { bg: "#064E3B", color: "#6EE7B7" }; // green
  if (value >= 51) return { bg: "#7C2D12", color: "#FDBA74" }; // yellow
  return { bg: "#7F1D1D", color: "#FCA5A5" }; // red (0–50)
};

// Build DrillDown data from API base record
const getBaseDrillDownData = (baseRecord) => {
  if (!baseRecord) return null;

  const stability = baseRecord.BaseStability?.[0];

  const fleetItems = (baseRecord.Fleet || []).map((f) => ({
    label: f.fleetType,
    value: f.fleetTypeCount.toString(),
    percentage: `${f.fleetTypePercentage}`,
  }));

  const crewTypeItems = (baseRecord.CrewType || []).map((c) => ({
    label: c.crewType === "FD" ? "Flight Deck" : "Cabin Crew",
    value: c.crewTypeCount.toString(),
    percentage: `${c.crewTypePercentage}`,
  }));

  const disruptionItems = (baseRecord.DisruptionType || []).map((d) => ({
    label: d.disruptionType,
    value: d.disruptionTypeCount.toString(),
    percentage: `${d.disruptionTypePercentage}`,
  }));

  const rankRows = (baseRecord.Rank || []).map((r) => [
    r.rank,
    r.rankCount.toString(),
    `${r.rankStability}%`,
    r.rankAvg.toString(),
  ]);

  return {
    title: `${baseRecord.Base} — Base Details`,
    subtitle: "Base stability breakdown and crew distribution",
    currentValue: stability?.stabilityPercentage?.toFixed(1) ?? "—",
    unit: "% stability",
    breakdowns: [
      { title: "By Fleet", items: fleetItems },
      { title: "By Crew Type", items: crewTypeItems },
      { title: "Disruption Types", items: disruptionItems },
    ],
    rawData: {
      title: "Rank Distribution",
      headers: ["Rank", "Count", "Stability", "Avg Changes"],
      rows: rankRows,
    },
  };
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
          <Skeleton variant="text" width="40%" sx={{ bgcolor: "#334155" }} />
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

const BottomBasesTable = () => {
  const [sortKey, setSortKey] = useState("stability");
  const [sortDir, setSortDir] = useState("desc"); // ✅ FIXED: desc = highest stability first
  const [selectedBase, setSelectedBase] = useState(null);

  const { data: rawData, status } = useSelector((state) => state.bottomBases);
  const isLoading = status === "loading";

  // Normalize API data → table rows
  const rows = Array.isArray(rawData)
    ? rawData.map((item) => ({
        name: item.Base,
        stability: item.BaseStability?.[0]?.stabilityPercentage ?? 0,
        disruptions: item.BaseStability?.[0]?.disruptionCount ?? 0,
        _raw: item, // keep full record for drill-down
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
          title="All Crew Bases"
          subheader="Bases with lowest roster stability • Click row for details"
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
                {["#", "Base", "Stability", "Disruptions"].map((h, i) => (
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
                      key={row.name}
                      hover
                      onClick={() => setSelectedBase(row._raw)}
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
                        {row.name}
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
                        {row.disruptions.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {selectedBase && (
        <DrillDownModal
          open={!!selectedBase}
          onOpenChange={(open) => !open && setSelectedBase(null)}
          data={getBaseDrillDownData(selectedBase)}
          icon={<MapPin size={24} />}
        />
      )}
    </>
  );
};

export default BottomBasesTable;
