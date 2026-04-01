import { useState, useMemo, useDeferredValue } from "react";
import { useSelector } from "react-redux";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Typography,
  TextField,
  InputAdornment,
  Paper,
  IconButton,
} from "@mui/material";
import { Users, X, Download, Search, ArrowUpDown } from "lucide-react";
import * as XLSX from "xlsx-js-style";
import { CrewLoader } from "../../Loader/Loader";
import { useFilters } from "../../../Context/FilterContext";

const montserrat = { fontFamily: "Montserrat" };

// ─── Status helpers ───────────────────────────────────────────────────────────
const resolveStatus = (score) => {
  if (score > 80) return "normal";
  if (score >= 60) return "monitor";
  return "critical";
};

const STATUS_LABEL = {
  critical: "Critical",
  monitor: "Monitor",
  normal: "Normal",
};

const getStatusColor = (s) =>
  s === "critical" ? "error" : s === "monitor" ? "warning" : "success";
const getStatusBgColor = (s) =>
  s === "critical" ? "#fee2e2" : s === "monitor" ? "#fef3c7" : "#dcfce7";
const getStatusTextColor = (s) =>
  s === "critical" ? "#991b1b" : s === "monitor" ? "#92400e" : "#166534";
const getBarColor = (s) =>
  s === "critical" ? "#ef4444" : s === "monitor" ? "#f59e0b" : "#10b981";

const getScoreChipStyle = (score) => {
  if (score < 60) return { bgcolor: "rgba(239,68,68,0.15)", color: "#f87171" };
  if (score <= 80)
    return { bgcolor: "rgba(245,158,11,0.15)", color: "#fbbf24" };
  return { bgcolor: "rgba(16,185,129,0.15)", color: "#34d399" };
};

// ─── Icon wrapper ─────────────────────────────────────────────────────────────
const IconWrapper = ({ icon: Icon, color, size = 20, bgColor }) => (
  <Box
    sx={{
      p: 1,
      borderRadius: 1.5,
      bgcolor: bgColor || "rgba(255,255,255,0.06)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <Icon size={size} color={color} />
  </Box>
);

// ─── Excel style constants ────────────────────────────────────────────────────
const HEADER_FILL = { fgColor: { rgb: "1E293B" } };
const ORANGE_FILL = { fgColor: { rgb: "F97316" } };
const ROW_EVEN = { fgColor: { rgb: "0F172A" } };
const ROW_ODD = { fgColor: { rgb: "1E293B" } };
const WHITE_FONT = {
  color: { rgb: "FFFFFF" },
  bold: false,
  name: "Calibri",
  sz: 11,
};
const BOLD_WHITE = { ...WHITE_FONT, bold: true };
const ORANGE_FONT = {
  color: { rgb: "F97316" },
  bold: true,
  name: "Calibri",
  sz: 11,
};
const TITLE_FONT = {
  color: { rgb: "F97316" },
  bold: true,
  name: "Calibri",
  sz: 14,
};
const BORDER = {
  top: { style: "thin", color: { rgb: "334155" } },
  bottom: { style: "thin", color: { rgb: "334155" } },
  left: { style: "thin", color: { rgb: "334155" } },
  right: { style: "thin", color: { rgb: "334155" } },
};

const statusFill = (status) => {
  if (status === "Critical") return { fgColor: { rgb: "7F1D1D" } };
  if (status === "Monitor") return { fgColor: { rgb: "78350F" } };
  return { fgColor: { rgb: "14532D" } };
};
const statusFont = (status) => {
  if (status === "Critical")
    return { color: { rgb: "FCA5A5" }, bold: true, name: "Calibri", sz: 11 };
  if (status === "Monitor")
    return { color: { rgb: "FDE68A" }, bold: true, name: "Calibri", sz: 11 };
  return { color: { rgb: "86EFAC" }, bold: true, name: "Calibri", sz: 11 };
};

// ─── Main component ───────────────────────────────────────────────────────────
const CrewExperienceView = () => {
  const [selectedCrew, setSelectedCrew] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data: rawData, status } = useSelector(
    (state) => state.stabilityCrewWise,
  );
  const isLoading = status === "loading";
  const { appliedFilters } = useFilters();

  // ─── Map API data ─────────────────────────────────────────────────────────
  const displayData = useMemo(() => {
    if (!rawData || !Array.isArray(rawData))
      return { crewRiskData: [], totalCrew: 0 };
    const crewRiskData = rawData.map((crew) => ({
      ...crew,
      status: resolveStatus(crew.stabilityScore),
      disruptions: Array.isArray(crew.disruptions)
        ? crew.disruptions.map((d) => ({ ...d }))
        : [],
    }));
    return { crewRiskData, totalCrew: crewRiskData.length };
  }, [rawData]);

  // ─── Filtered + sorted ────────────────────────────────────────────────────
  const filteredAndSortedData = useMemo(() => {
    let result = [...displayData.crewRiskData];
    if (deferredSearchQuery) {
      const lq = deferredSearchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.id?.toString().toLowerCase().includes(lq) ||
          c.name?.toLowerCase().includes(lq),
      );
    }
    if (sortConfig.key) {
      result.sort((a, b) => {
        let av = a[sortConfig.key];
        let bv = b[sortConfig.key];
        if (typeof av === "string") av = av.toLowerCase();
        if (typeof bv === "string") bv = bv.toLowerCase();
        if (av < bv) return sortConfig.direction === "asc" ? -1 : 1;
        if (av > bv) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [displayData.crewRiskData, sortConfig, deferredSearchQuery]);

  // ─── Handlers ────────────────────────────────────────────────────────────
  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleChangePage = (_e, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const paginatedData = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredAndSortedData.slice(start, start + rowsPerPage);
  }, [filteredAndSortedData, page, rowsPerPage]);

  const handleCrewClick = (crewId) => {
    const details = displayData.crewRiskData.find((c) => c.id === crewId);
    if (details) setSelectedCrew(details);
  };

  // ─── Aggregate Export ─────────────────────────────────────────────────────
  const exportToExcel = () => {
    const monthYear = appliedFilters.monthYear;
    const fileName = `StatMach_DisruptionAggregationReport_${monthYear}.xlsx`;
    const reportTitle = "Crew Disruption Aggregation Report";
    const headers = [
      "Crew ID",
      "Name",
      "Total Days Disrupted",
      "Stability Score",
      "Status",
    ];
    const colWidths = [14, 28, 22, 18, 14];

    const ws = XLSX.utils.aoa_to_sheet([]);

    // Title row (row 1)
    XLSX.utils.sheet_add_aoa(ws, [[reportTitle]], { origin: "A1" });
    ws["A1"].s = {
      font: TITLE_FONT,
      fill: { patternType: "solid", ...HEADER_FILL },
      alignment: { horizontal: "left", vertical: "center" },
      border: BORDER,
    };

    // Generated on row (row 2)
    XLSX.utils.sheet_add_aoa(
      ws,
      [[`Generated on: ${new Date().toLocaleString("en-GB")}`]],
      { origin: "A2" },
    );
    ws["A2"].s = {
      font: { color: { rgb: "94A3B8" }, italic: true, name: "Calibri", sz: 10 },
      fill: { patternType: "solid", ...HEADER_FILL },
      alignment: { horizontal: "left", vertical: "center" },
      border: BORDER,
    };

    // Blank spacer row (row 3)
    XLSX.utils.sheet_add_aoa(ws, [[""]], { origin: "A3" });
    ws["A3"] = {
      v: "",
      t: "s",
      s: { fill: { patternType: "solid", ...HEADER_FILL }, border: BORDER },
    };

    // Column header row (row 4)
    XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A4" });
    headers.forEach((_, i) => {
      const ref = XLSX.utils.encode_cell({ r: 3, c: i });
      ws[ref].s = {
        font: BOLD_WHITE,
        fill: { patternType: "solid", ...ORANGE_FILL },
        border: BORDER,
        alignment: { horizontal: "center", vertical: "center" },
      };
    });

    // Data rows (row 5 onward)
    filteredAndSortedData.forEach((c, rowIdx) => {
      const statusLabel = STATUS_LABEL[c.status];
      const rowData = [
        c.id,
        c.name,
        c.totalDisruptions ?? "N/A",
        `${c.stabilityScore}%`,
        statusLabel,
      ];
      XLSX.utils.sheet_add_aoa(ws, [rowData], {
        origin: { r: 4 + rowIdx, c: 0 },
      });

      const rowFill = rowIdx % 2 === 0 ? ROW_EVEN : ROW_ODD;
      rowData.forEach((_, colIdx) => {
        const ref = XLSX.utils.encode_cell({ r: 4 + rowIdx, c: colIdx });
        if (!ws[ref]) ws[ref] = { v: rowData[colIdx], t: "s" };
        const isStatus = colIdx === 4;
        ws[ref].s = {
          font: isStatus ? statusFont(statusLabel) : WHITE_FONT,
          fill: isStatus
            ? { patternType: "solid", ...statusFill(statusLabel) }
            : { patternType: "solid", ...rowFill },
          border: BORDER,
          alignment: {
            horizontal: colIdx === 1 ? "left" : "center",
            vertical: "center",
          },
        };
      });
    });

    ws["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 4 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 4 } },
    ];
    ws["!cols"] = colWidths.map((w) => ({ wch: w }));
    // Fixed: row heights for title, generated-on, spacer, header, and ALL data rows
    ws["!rows"] = [
      { hpt: 28 }, // row 1 – title
      { hpt: 18 }, // row 2 – generated on
      { hpt: 8 }, // row 3 – spacer
      { hpt: 22 }, // row 4 – column headers
      ...filteredAndSortedData.map(() => ({ hpt: 22 })), // data rows
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Crew Experience");
    XLSX.writeFile(wb, fileName);
  };

  // ─── Individual Crew Export ───────────────────────────────────────────────
  const exportCrewToExcel = (crew) => {
    const monthYear = appliedFilters.monthYear;
    const fileName = `StatMach_IndividualDisruptionReport_${crew.id} - ${crew.name}_${monthYear}.xlsx`;
    const statusLabel = STATUS_LABEL[crew.status];
    const disruptions = crew.disruptions || [];

    const ws = XLSX.utils.aoa_to_sheet([]);

    // ── Summary header block (rows 1–6) ──────────────────────────────────
    const summaryRows = [
      ["Individual Disruption Report"], // row 1
      [`Crew: ${crew.id} - ${crew.name}`], // row 2
      [`Stability Score: ${crew.stabilityScore}%`], // row 3
      [`Status: ${statusLabel}`], // row 4
      [`Total Days Disrupted: ${crew.totalDisruptions ?? "N/A"}`], // row 5
      [`Generated on: ${new Date().toLocaleString("en-GB")}`], // row 6
      [""], // row 7 – spacer
    ];

    XLSX.utils.sheet_add_aoa(ws, summaryRows, { origin: "A1" });

    const summaryStyles = [
      { font: TITLE_FONT, fill: HEADER_FILL },
      { font: BOLD_WHITE, fill: HEADER_FILL },
      {
        font: {
          color: {
            rgb:
              crew.stabilityScore > 80
                ? "86EFAC"
                : crew.stabilityScore >= 60
                  ? "FDE68A"
                  : "FCA5A5",
          },
          bold: true,
          name: "Calibri",
          sz: 11,
        },
        fill: HEADER_FILL,
      },
      { font: statusFont(statusLabel), fill: statusFill(statusLabel) },
      { font: ORANGE_FONT, fill: HEADER_FILL },
      {
        font: {
          color: { rgb: "94A3B8" },
          italic: true,
          name: "Calibri",
          sz: 10,
        },
        fill: HEADER_FILL,
      },
    ];

    summaryStyles.forEach((style, i) => {
      const ref = `A${i + 1}`;
      if (!ws[ref]) ws[ref] = { v: summaryRows[i][0], t: "s" };
      ws[ref].s = {
        font: style.font,
        fill: { patternType: "solid", ...style.fill },
        border: BORDER,
        alignment: { horizontal: "left", vertical: "center" },
      };
    });

    // Spacer row 7
    const spacerRef = "A7";
    if (!ws[spacerRef]) ws[spacerRef] = { v: "", t: "s" };
    ws[spacerRef].s = {
      fill: { patternType: "solid", ...HEADER_FILL },
      border: BORDER,
    };

    // ── Column headers (row 8) ────────────────────────────────────────────
    const disruHeaders = ["Date", "Type", "Changes"];
    XLSX.utils.sheet_add_aoa(ws, [disruHeaders], { origin: "A8" });
    disruHeaders.forEach((_, i) => {
      const ref = XLSX.utils.encode_cell({ r: 7, c: i });
      ws[ref].s = {
        font: BOLD_WHITE,
        fill: { patternType: "solid", ...ORANGE_FILL },
        border: BORDER,
        alignment: { horizontal: "center", vertical: "center" },
      };
    });

    // ── Disruption data rows (row 9 onward) ───────────────────────────────
    const typeColorFont = (type) => {
      if (type === "Sick")
        return {
          color: { rgb: "FCD34D" },
          bold: false,
          name: "Calibri",
          sz: 11,
        };
      if (type === "Time")
        return {
          color: { rgb: "93C5FD" },
          bold: false,
          name: "Calibri",
          sz: 11,
        };
      if (type === "Base")
        return {
          color: { rgb: "C4B5FD" },
          bold: false,
          name: "Calibri",
          sz: 11,
        };
      return WHITE_FONT;
    };

    disruptions.forEach((d, rowIdx) => {
      const rowData = [d.date, d.type, d.changes || "N/A"];
      const excelRow = 8 + rowIdx; // 0-indexed row = 8 + rowIdx (row 9, 10, …)
      XLSX.utils.sheet_add_aoa(ws, [rowData], {
        origin: { r: excelRow, c: 0 },
      });

      const rowFill = rowIdx % 2 === 0 ? ROW_EVEN : ROW_ODD;
      rowData.forEach((_, colIdx) => {
        const ref = XLSX.utils.encode_cell({ r: excelRow, c: colIdx });
        if (!ws[ref]) ws[ref] = { v: rowData[colIdx], t: "s" };
        ws[ref].s = {
          font: colIdx === 1 ? typeColorFont(d.type) : WHITE_FONT,
          fill: { patternType: "solid", ...rowFill },
          border: BORDER,
          alignment: { horizontal: "left", vertical: "center" },
        };
      });
    });

    // Merges for summary rows (cols A–C)
    ws["!merges"] = summaryStyles
      .map((_, i) => ({
        s: { r: i, c: 0 },
        e: { r: i, c: 2 },
      }))
      .concat([{ s: { r: 6, c: 0 }, e: { r: 6, c: 2 } }]); // spacer merge

    ws["!cols"] = [{ wch: 18 }, { wch: 14 }, { wch: 40 }];

    // Fixed: explicit heights for ALL rows including every data row
    ws["!rows"] = [
      { hpt: 28 }, // row 1  – title
      { hpt: 20 }, // row 2  – crew id/name
      { hpt: 20 }, // row 3  – stability score
      { hpt: 20 }, // row 4  – status
      { hpt: 20 }, // row 5  – total days disrupted
      { hpt: 18 }, // row 6  – generated on
      { hpt: 8 }, // row 7  – spacer
      { hpt: 22 }, // row 8  – column headers
      ...disruptions.map(() => ({ hpt: 22 })), // row 9+ – one per disruption
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Disruption Report");
    XLSX.writeFile(wb, fileName);
  };

  if (isLoading) return <CrewLoader />;

  return (
    <Box sx={{ ...montserrat, color: "#e2e8f0", pb: 4 }}>
      {/* ── Page Header ───────────────────────────────────────────────────── */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <IconWrapper icon={Users} color="#f97316" size={26} />
          Crew Disruption Aggregation Table
        </Typography>

        <Button
          variant="contained"
          size="small"
          onClick={exportToExcel}
          startIcon={<Download size={16} />}
          sx={{
            bgcolor: "#f97316",
            "&:hover": { bgcolor: "#ea580c" },
            textTransform: "none",
            ...montserrat,
          }}
        >
          Export Excel
        </Button>
      </Box>

      {/* ── Table Section ─────────────────────────────────────────────────── */}
      <Paper
        elevation={0}
        sx={{
          mt: 4,
          border: "1px solid #475569",
          borderRadius: 3,
          bgcolor: "#0f172a",
          overflow: "hidden",
        }}
      >
        {/* Toolbar */}
        <Box
          sx={{
            p: 3,
            borderBottom: "1px solid #334155",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box>
              <Typography variant="subtitle1" fontWeight={600} color="#f8fafc">
                All Crew Members
              </Typography>
              <Typography variant="body2" color="#94a3b8" sx={{ mt: 0.5 }}>
                Showing {filteredAndSortedData.length} crew members
              </Typography>
            </Box>
          </Box>

          <TextField
            placeholder="Search by ID or Name..."
            size="small"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={18} color="#94a3b8" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              width: 250,
              "& .MuiOutlinedInput-root": {
                color: "#f8fafc",
                bgcolor: "rgba(255,255,255,0.05)",
                "& fieldset": { borderColor: "#334155" },
                "&:hover fieldset": { borderColor: "#f97316" },
                "&.Mui-focused fieldset": { borderColor: "#f97316" },
              },
            }}
          />
        </Box>

        {/* Table */}
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                {[
                  { id: "id", label: "Crew ID" },
                  { id: "name", label: "Name" },
                  { id: "totalDisruptions", label: "Total Days Disrupted" },
                  { id: "stabilityScore", label: "Stability Score" },
                  { id: "status", label: "Status" },
                ].map((header) => (
                  <TableCell
                    key={header.id}
                    onClick={() => handleSort(header.id)}
                    sx={{
                      fontWeight: 600,
                      color: "#cbd5e1",
                      bgcolor: "rgba(30,41,59,0.9)",
                      ...montserrat,
                      borderBottom: "1px solid #334155",
                      cursor: "pointer",
                      "&:hover": { bgcolor: "rgba(30,41,59,1)" },
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      {header.label}
                      <ArrowUpDown
                        size={14}
                        color={
                          sortConfig.key === header.id ? "#f97316" : "#475569"
                        }
                      />
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginatedData.map((crew) => (
                <TableRow
                  key={crew.id}
                  hover
                  onClick={() => handleCrewClick(crew.id)}
                  sx={{
                    cursor: "pointer",
                    "&:last-child td": { borderBottom: 0 },
                  }}
                >
                  <TableCell sx={{ color: "#94a3b8", ...montserrat }}>
                    {crew.id}
                  </TableCell>

                  <TableCell
                    sx={{ color: "#e2e8f0", fontWeight: 500, ...montserrat }}
                  >
                    {crew.name}
                  </TableCell>

                  <TableCell sx={{ ...montserrat }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        color: "#e2e8f0",
                      }}
                    >
                      {crew.totalDisruptions ?? "N/A"}
                      <Box
                        sx={{
                          width: 80,
                          height: 6,
                          bgcolor: "rgba(255,255,255,0.08)",
                          borderRadius: 4,
                          overflow: "hidden",
                        }}
                      >
                        <Box
                          sx={{
                            height: "100%",
                            width: `${Math.min((crew.totalDisruptions ?? 0) * 12, 100)}%`,
                            bgcolor: getBarColor(crew.status),
                          }}
                        />
                      </Box>
                    </Box>
                  </TableCell>

                  <TableCell sx={{ ...montserrat }}>
                    <Chip
                      label={`${crew.stabilityScore}%`}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        ...getScoreChipStyle(crew.stabilityScore),
                      }}
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={STATUS_LABEL[crew.status]}
                      color={getStatusColor(crew.status)}
                      size="small"
                      sx={{ fontWeight: 500, ...montserrat }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filteredAndSortedData.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25, 50, 100]}
          sx={{
            color: "#e2e8f0",
            borderTop: "1px solid #334155",
            ...montserrat,
            "& .MuiTablePagination-selectIcon": { color: "#94a3b8" },
            "& .MuiTablePagination-actions": { color: "#94a3b8" },
          }}
        />
      </Paper>

      {/* ── Crew Details Dialog ───────────────────────────────────────────── */}
      <Dialog
        open={!!selectedCrew}
        onClose={() => setSelectedCrew(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "#0f172a",
            borderRadius: 3,
            border: "1px solid #334155",
            overflow: "hidden",
            boxShadow: "0 20px 70px rgba(0,0,0,0.7)",
          },
        }}
      >
        {selectedCrew && (
          <>
            {/* Dialog Title Bar */}
            <Box
              sx={{
                position: "relative",
                p: 3,
                pb: 2,
                borderBottom: "1px solid #334155",
                display: "flex",
                alignItems: "center",
                gap: 2,
                bgcolor: "rgba(15,23,42,0.9)",
              }}
            >
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: "50%",
                  bgcolor: getStatusBgColor(selectedCrew.status),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Users
                  size={28}
                  color={getStatusTextColor(selectedCrew.status)}
                />
              </Box>

              <Box sx={{ flexGrow: 1 }}>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ color: "#f8fafc", ...montserrat }}
                >
                  {selectedCrew.id} - {selectedCrew.name}
                </Typography>
                <Typography
                  variant="body2"
                  color="#94a3b8"
                  sx={{ ...montserrat }}
                >
                  Disruption History &amp; Analysis
                </Typography>
              </Box>

              <Button
                variant="contained"
                size="small"
                onClick={() => exportCrewToExcel(selectedCrew)}
                startIcon={<Download size={16} />}
                sx={{
                  mr: 5,
                  bgcolor: "#f97316",
                  "&:hover": { bgcolor: "#ea580c" },
                  textTransform: "none",
                  flexShrink: 0,
                  ...montserrat,
                }}
              >
                Export Excel
              </Button>

              <IconButton
                onClick={() => setSelectedCrew(null)}
                sx={{
                  position: "absolute",
                  right: 16,
                  top: 16,
                  color: "#94A3B8",
                  p: 0.6,
                  border: "2px solid #f59e0b",
                  borderRadius: 9,
                  "&:hover": {
                    bgcolor: "rgba(245,158,11,0.12)",
                    color: "#f59e0b",
                  },
                }}
              >
                <X size={20} />
              </IconButton>
            </Box>

            <DialogContent sx={{ p: 3, pt: 3 }}>
              {/* Stats row */}
              <Grid container spacing={2} sx={{ mb: 4 }}>
                {[
                  {
                    label: "Stability Score",
                    value: `${selectedCrew.stabilityScore}%`,
                    valueColor:
                      selectedCrew.stabilityScore > 80
                        ? "#10b981"
                        : selectedCrew.stabilityScore >= 60
                          ? "#f59e0b"
                          : "#ef4444",
                  },
                  {
                    label: "Total Days Disrupted",
                    value: selectedCrew.totalDisruptions ?? "N/A",
                    valueColor: "#f8fafc",
                  },
                ].map(({ label, value, valueColor }) => (
                  <Grid key={label} size={{ xs: 12, sm: 4 }}>
                    <Paper
                      sx={{
                        p: 2.5,
                        bgcolor: "rgba(30,41,59,0.5)",
                        borderRadius: 2.5,
                        border: "1px solid #334155",
                        textAlign: "center",
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="#94a3b8"
                        gutterBottom
                        sx={{ ...montserrat }}
                      >
                        {label}
                      </Typography>
                      <Typography
                        variant="h4"
                        fontWeight={700}
                        sx={{ color: valueColor, ...montserrat }}
                      >
                        {value}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}

                <Grid size={{ xs: 12, sm: 4 }}>
                  <Paper
                    sx={{
                      p: 2.5,
                      bgcolor: "rgba(30,41,59,0.5)",
                      borderRadius: 2.5,
                      border: "1px solid #334155",
                      textAlign: "center",
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="#94a3b8"
                      gutterBottom
                      sx={{ ...montserrat }}
                    >
                      Status
                    </Typography>
                    <Chip
                      label={STATUS_LABEL[selectedCrew.status]}
                      color={getStatusColor(selectedCrew.status)}
                      size="medium"
                      sx={{
                        fontSize: "1rem",
                        fontWeight: 600,
                        px: 2,
                        height: 36,
                        ...montserrat,
                      }}
                    />
                  </Paper>
                </Grid>
              </Grid>

              {/* Recent Disruptions */}
              <Typography
                variant="subtitle1"
                fontWeight={600}
                sx={{ color: "#e2e8f0", mb: 2, ...montserrat }}
              >
                Recent Disruptions
              </Typography>

              <TableContainer
                component={Paper}
                sx={{
                  bgcolor: "rgba(15,23,42,0.7)",
                  border: "1px solid #334155",
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "rgba(30,41,59,0.9)" }}>
                      {["Date", "Type", "Changes"].map((h) => (
                        <TableCell
                          key={h}
                          sx={{
                            color: "#cbd5e1",
                            fontWeight: 600,
                            py: 1.5,
                            px: 2,
                            ...montserrat,
                          }}
                        >
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedCrew.disruptions.map((disruption, idx) => (
                      <TableRow
                        key={idx}
                        hover
                        sx={{ "&:last-child td": { borderBottom: 0 } }}
                      >
                        <TableCell
                          sx={{
                            color: "#94a3b8",
                            py: 1.5,
                            px: 2,
                            ...montserrat,
                          }}
                        >
                          {disruption.date}
                        </TableCell>

                        <TableCell sx={{ py: 1.5, px: 2 }}>
                          <Chip
                            label={disruption.type}
                            size="small"
                            sx={{
                              minWidth: 64,
                              fontWeight: 500,
                              bgcolor:
                                disruption.type === "Sick"
                                  ? "rgba(245,158,11,0.2)"
                                  : disruption.type === "Time"
                                    ? "rgba(59,130,246,0.2)"
                                    : disruption.type === "Base"
                                      ? "rgba(168,85,247,0.2)"
                                      : "rgba(100,116,139,0.2)",
                              color:
                                disruption.type === "Sick"
                                  ? "#fbbf24"
                                  : disruption.type === "Time"
                                    ? "#60a5fa"
                                    : disruption.type === "Base"
                                      ? "#c084fc"
                                      : "#cbd5e1",
                              ...montserrat,
                            }}
                          />
                        </TableCell>

                        <TableCell
                          sx={{
                            color: "#e2e8f0",
                            fontSize: "0.875rem",
                            py: 1.5,
                            px: 2,
                            ...montserrat,
                          }}
                        >
                          {disruption.changes || "N/A"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default CrewExperienceView;
