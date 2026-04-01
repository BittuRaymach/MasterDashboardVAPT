// import { useState, useMemo, useEffect, useCallback, memo } from "react";
// import * as XLSX from "xlsx-js-style";
// import {
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   IconButton,
//   TextField,
//   Box,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   Typography,
//   InputAdornment,
//   MenuItem,
//   Select,
//   FormControl,
//   Stack,
//   Chip,
//   Divider,
//   Button,
// } from "@mui/material";
// import { X, Search, Download } from "lucide-react";
// import BreakdownTable from "../DrillDown/BreakdownTable";
// import { ChartLoader } from "../../Loader/Loader";

// // ── Memoized row — prevents full list re-render on every keystroke ────────────
// const CrewRow = memo(({ crew, index, accentColor }) => (
//   <TableRow
//     hover
//     sx={{
//       "&:hover": { bgcolor: "rgba(255,255,255,0.02)" },
//       bgcolor: "transparent",
//       "& .MuiTableCell-root": { borderBottom: "1px solid #1e293b" },
//     }}
//   >
//     <TableCell sx={{ color: "#64748b", fontFamily: "Montserrat", py: 1.5 }}>
//       {index + 1}
//     </TableCell>
//     <TableCell
//       sx={{
//         color: "#f8fafc",
//         fontWeight: 600,
//         fontFamily: "Montserrat",
//         py: 1.5,
//       }}
//     >
//       {crew.id}
//     </TableCell>
//     <TableCell sx={{ color: "#cbd5e1", fontFamily: "Montserrat", py: 1.5 }}>
//       {crew.name}
//     </TableCell>
//     <TableCell sx={{ color: "#cbd5e1", fontFamily: "Montserrat", py: 1.5 }}>
//       {crew.type}
//     </TableCell>
//     <TableCell
//       align="right"
//       sx={{
//         color: accentColor,
//         fontWeight: 700,
//         fontFamily: "Montserrat",
//         py: 1.5,
//       }}
//     >
//       {crew.count}
//     </TableCell>
//   </TableRow>
// ));
// CrewRow.displayName = "CrewRow";

// const CrewListModal = ({ open, onClose, data, icon }) => {
//   const [searchTerm, setSearchTerm] = useState("");
//   const [debouncedSearchTerm, setDebounced] = useState("");
//   const [sortBy, setSortBy] = useState("count");
//   const [sortOrder, setSortOrder] = useState("desc");
//   const [mounted, setMounted] = useState(false);

//   useEffect(() => {
//     const t = setTimeout(() => setDebounced(searchTerm), 250);
//     return () => clearTimeout(t);
//   }, [searchTerm]);

//   useEffect(() => {
//     if (open) {
//       const id = requestAnimationFrame(() => setMounted(true));
//       return () => cancelAnimationFrame(id);
//     }
//     const id = setTimeout(() => setMounted(false), 0);
//     return () => clearTimeout(id);
//   }, [open]);

//   const handleClose = useCallback(() => {
//     setSearchTerm("");
//     setDebounced("");
//     onClose();
//   }, [onClose]);

//   const handleSortChange = useCallback((e) => {
//     const val = e.target.value;
//     setSortBy(val);
//     setSortOrder(val === "count" ? "desc" : "asc");
//   }, []);

//   const rawCrewData = data?.rawCrewData ?? null;
//   const basesData = data?.bases ?? null;

//   const filteredAndSortedCrew = useMemo(() => {
//     if (!rawCrewData) return [];
//     const search = debouncedSearchTerm.toLowerCase();
//     const result = search
//       ? rawCrewData.filter(
//           (c) =>
//             (c.id && c.id.toLowerCase().includes(search)) ||
//             (c.name && c.name.toLowerCase().includes(search)) ||
//             (c.type && c.type.toLowerCase().includes(search)),
//         )
//       : rawCrewData;

//     return [...result].sort((a, b) => {
//       let cA, cB;
//       switch (sortBy) {
//         case "name":
//           cA = (a.name || "").toLowerCase();
//           cB = (b.name || "").toLowerCase();
//           break;
//         case "type":
//           cA = (a.type || "").toLowerCase();
//           cB = (b.type || "").toLowerCase();
//           break;
//         case "count":
//           cA = a.count || 0;
//           cB = b.count || 0;
//           break;
//         default:
//           cA = a.id || "";
//           cB = b.id || "";
//       }
//       return sortOrder === "asc" ? (cA > cB ? 1 : -1) : cA < cB ? 1 : -1;
//     });
//   }, [rawCrewData, debouncedSearchTerm, sortBy, sortOrder]);

//   const baseBreakdownItems = useMemo(
//     () =>
//       (basesData || []).map((b) => ({
//         label: b.baseName,
//         value: b.count,
//         percentage: b.percentage.toFixed(1),
//       })),
//     [basesData],
//   );

//   // ── Excel Export Function ─────────────────────────────────────────────────
//   const handleExportExcel = useCallback(() => {
//     if (!data || !filteredAndSortedCrew.length) return;

//     const wb = XLSX.utils.book_new();
//     const timestamp = new Date().toLocaleString("en-GB", {
//       day: "2-digit",
//       month: "2-digit",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//       second: "2-digit",
//     });

//     // Build sheet data: Title row, Generated row, empty row, headers, then data
//     const sheetData = [];

//     // Title row
//     sheetData.push([data.title || "Crew Report"]);
//     // Generated timestamp row
//     sheetData.push([`Generated on: ${timestamp}`]);
//     // Empty row
//     sheetData.push([]);

//     // Header row
//     sheetData.push(["S.No", "Crew ID", "Name", "Type", "Changes"]);

//     // Data rows
//     filteredAndSortedCrew.forEach((crew, idx) => {
//       sheetData.push([
//         idx + 1,
//         crew.id || "-",
//         crew.name || "-",
//         crew.type || "-",
//         crew.count || 0,
//       ]);
//     });

//     const ws = XLSX.utils.aoa_to_sheet(sheetData);

//     // Set column widths
//     ws["!cols"] = [
//       { wch: 8 }, // S.No
//       { wch: 15 }, // Crew ID
//       { wch: 35 }, // Name
//       { wch: 12 }, // Type
//       { wch: 16 }, // Changes
//     ];

//     const accentColor = data.color || "#90caf9";
//     const accentRGB = accentColor.replace("#", "");

//     // Style title (row 1, merged across all columns)
//     ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }];
//     ws["A1"].s = {
//       font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
//       fill: { fgColor: { rgb: accentRGB } },
//       alignment: { horizontal: "center", vertical: "center" },
//     };

//     // Style "Generated on" row (row 2)
//     ws["A2"].s = {
//       font: { italic: true, sz: 10, color: { rgb: "666666" } },
//       alignment: { horizontal: "left", vertical: "center" },
//     };

//     // Style header row (row 4)
//     ["A4", "B4", "C4", "D4", "E4"].forEach((cell) => {
//       if (ws[cell]) {
//         ws[cell].s = {
//           font: { bold: true, color: { rgb: "FFFFFF" }, sz: 11 },
//           fill: { fgColor: { rgb: "1E293B" } },
//           alignment: { horizontal: "center", vertical: "center" },
//           border: {
//             top: { style: "thin", color: { rgb: "CCCCCC" } },
//             bottom: { style: "thin", color: { rgb: "CCCCCC" } },
//             left: { style: "thin", color: { rgb: "CCCCCC" } },
//             right: { style: "thin", color: { rgb: "CCCCCC" } },
//           },
//         };
//       }
//     });

//     // Style data rows (alternating colors)
//     filteredAndSortedCrew.forEach((_, idx) => {
//       const rowNum = idx + 5; // Row 5 onwards (after title, generated, empty, header)
//       const isEven = idx % 2 === 0;
//       const bgColor = isEven ? "F9FAFB" : "FFFFFF";

//       ["A", "B", "C", "D", "E"].forEach((col) => {
//         const cellRef = `${col}${rowNum}`;
//         if (ws[cellRef]) {
//           ws[cellRef].s = {
//             font: { sz: 10 },
//             fill: { fgColor: { rgb: bgColor } },
//             alignment: {
//               horizontal: col === "B" || col === "D" || col === "E"  ? "center" : "left",
//               vertical: "center",
//             },
//             border: {
//               bottom: { style: "thin", color: { rgb: "E5E7EB" } },
//               right: { style: "thin", color: { rgb: "E5E7EB" } },
//             },
//           };
//           // Bold the Changes column
//           if (col === "E") {
//             ws[cellRef].s.font.bold = true;
//           }
//         }
//       });
//     });

//     XLSX.utils.book_append_sheet(wb, ws, "Crew Details");

//     // Dynamic filename with timestamp
//     const fileTimestamp = new Date()
//       .toISOString()
//       .replace(/[:.]/g, "-")
//       .slice(0, 19);
//     const fileName = `${(data.title || "Crew_Report").replace(/\s+/g, "_")}_${fileTimestamp}.xlsx`;

//     XLSX.writeFile(wb, fileName);
//   }, [data, filteredAndSortedCrew]);

//   if (!data) return null;

//   const accentColor = data.color || "#90caf9";
//   const accentBg = `${accentColor}15`;

//   return (
//     <Dialog
//       open={open}
//       onClose={handleClose}
//       maxWidth="md"
//       fullWidth
//       keepMounted={false}
//       TransitionProps={{ unmountOnExit: true }}
//       transitionDuration={{ enter: 150, exit: 100 }}
//       PaperProps={{
//         sx: {
//           bgcolor: "#0f172a",
//           color: "#e2e8f0",
//           borderRadius: 3,
//           border: `1px solid ${accentColor}40`,
//           boxShadow: "0 25px 50px -12px rgba(0,0,0,0.8)",
//           overflow: "hidden",
//           backgroundImage: "none",
//           maxHeight: "85vh",
//         },
//       }}
//     >
//       <DialogTitle
//         sx={{
//           p: 2,
//           bgcolor: accentBg,
//           display: "flex",
//           alignItems: "center",
//           gap: 3,
//           borderBottom: `1px solid ${accentColor}30`,
//           flexShrink: 0,
//         }}
//       >
//         {icon && (
//           <Box
//             sx={{
//               width: 46,
//               height: 46,
//               borderRadius: 2.5,
//               bgcolor: accentColor,
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               boxShadow: `0 0 15px ${accentColor}60`,
//             }}
//           >
//             {icon}
//           </Box>
//         )}

//         <Box sx={{ flex: 1 }}>
//           <Typography
//             variant="h5"
//             sx={{
//               fontWeight: 700,
//               fontFamily: "Montserrat",
//               color: "#F8FAFC",
//               mb: 0.5,
//             }}
//           >
//             {data.title}
//           </Typography>
//           <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
//             <Typography
//               variant="h5"
//               sx={{
//                 fontWeight: 800,
//                 fontFamily: "Montserrat",
//                 color: accentColor,
//                 lineHeight: 1,
//               }}
//             >
//               {data.currentValue}
//               {data.unit}
//             </Typography>
//             {data.subtitle && (
//               <Typography
//                 variant="body2"
//                 sx={{
//                   fontFamily: "Montserrat",
//                   color: "#7588A3",
//                   fontWeight: 500,
//                 }}
//               >
//                 {data.subtitle}
//               </Typography>
//             )}
//           </Box>
//         </Box>

//         <IconButton
//           onClick={handleClose}
//           size="small"
//           sx={{
//             color: "#94a3b8",
//             bgcolor: "rgba(255,255,255,0.05)",
//             border: "1px solid rgba(255,255,255,0.1)",
//             "&:hover": { bgcolor: "rgba(255,255,255,0.1)", color: "#ffffff" },
//           }}
//         >
//           <X size={22} />
//         </IconButton>
//       </DialogTitle>

//       <DialogContent
//         sx={{
//           p: 0,
//           display: "flex",
//           flexDirection: "column",
//           overflow: "hidden",
//         }}
//       >
//         <Box
//           sx={{
//             flex: 1,
//             overflowY: "auto",
//             p: 3,
//             display: "flex",
//             flexDirection: "column",
//             gap: 4,
//             WebkitOverflowScrolling: "touch",
//             willChange: "scroll-position",
//             "&::-webkit-scrollbar": { width: 8 },
//             "&::-webkit-scrollbar-track": { bgcolor: "#0f172a" },
//             "&::-webkit-scrollbar-thumb": {
//               backgroundColor: "#334155",
//               borderRadius: 4,
//             },
//           }}
//         >
//           {!mounted ? (
//             <ChartLoader />
//           ) : (
//             <>
//               {data.breakdowns &&
//                 data.breakdowns.map((breakdown, idx) => (
//                   <Box key={idx} sx={{ mb: 4 }}>
//                     <BreakdownTable
//                       title={breakdown.title}
//                       items={breakdown.items}
//                       accentColor={accentColor}
//                     />
//                   </Box>
//                 ))}

//               {baseBreakdownItems.length > 0 && (
//                 <BreakdownTable
//                   title="By Base"
//                   items={baseBreakdownItems}
//                   accentColor={accentColor}
//                 />
//               )}

//               <Divider sx={{ borderColor: "#1e293b" }} />

//               <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
//                 <Stack
//                   direction="row"
//                   alignItems="center"
//                   justifyContent="space-between"
//                   mb={1}
//                 >
//                   <Typography
//                     variant="subtitle1"
//                     sx={{
//                       fontWeight: 700,
//                       fontFamily: "Montserrat",
//                       color: "#f1f5f9",
//                       borderLeft: `4px solid ${accentColor}`,
//                       pl: 1.5,
//                     }}
//                   >
//                     Crew in this Range
//                   </Typography>
//                   <Stack direction="row" spacing={1} alignItems="center">
//                     {/* Excel Export Button */}
//                     <Button
//                       variant="contained"
//                       size="small"
//                       startIcon={<Download size={16} />}
//                       onClick={handleExportExcel}
//                       disabled={filteredAndSortedCrew.length === 0}
//                       sx={{
//                         bgcolor: accentColor,
//                         color: "#fff",
//                         fontFamily: "Montserrat",
//                         fontSize: "0.75rem",
//                         fontWeight: 600,
//                         textTransform: "none",
//                         px: 2,
//                         py: 0.5,
//                         "&:hover": { bgcolor: accentColor, opacity: 0.85 },
//                         "&:disabled": { bgcolor: "#334155", color: "#64748b" },
//                       }}
//                     >
//                       Export Excel
//                     </Button>
//                     <Chip
//                       label={`Total: ${filteredAndSortedCrew.length}`}
//                       size="small"
//                       sx={{
//                         bgcolor: "#1e293b",
//                         color: accentColor,
//                         fontWeight: 600,
//                         fontSize: "0.75rem",
//                       }}
//                     />
//                   </Stack>
//                 </Stack>

//                 <Stack direction="row" spacing={2} mb={1}>
//                   <TextField
//                     fullWidth
//                     variant="outlined"
//                     size="small"
//                     placeholder="Search by ID, Name or Type..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     inputProps={{ autoComplete: "off" }}
//                     InputProps={{
//                       startAdornment: (
//                         <InputAdornment position="start">
//                           <Search size={18} color="#7588A3" />
//                         </InputAdornment>
//                       ),
//                     }}
//                     sx={{
//                       "& .MuiOutlinedInput-root": {
//                         bgcolor: "#1e293b",
//                         color: "#f0f0f0",
//                         fontFamily: "Montserrat",
//                         fontSize: "0.875rem",
//                         "& fieldset": { borderColor: "#334155" },
//                         "&:hover fieldset": { borderColor: "#475569" },
//                         "&.Mui-focused fieldset": { borderColor: accentColor },
//                       },
//                     }}
//                   />

//                   <FormControl sx={{ minWidth: 180 }}>
//                     <Select
//                       value={sortBy}
//                       onChange={handleSortChange}
//                       size="small"
//                       sx={{
//                         bgcolor: "#1e293b",
//                         color: "#f8fafc",
//                         fontFamily: "Montserrat",
//                         fontSize: "0.875rem",
//                         "& .MuiOutlinedInput-notchedOutline": {
//                           borderColor: "#334155",
//                         },
//                         "&:hover .MuiOutlinedInput-notchedOutline": {
//                           borderColor: "#475569",
//                         },
//                         "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
//                           borderColor: accentColor,
//                         },
//                       }}
//                     >
//                       <MenuItem value="id">Sort by ID</MenuItem>
//                       <MenuItem value="name">Sort by Name</MenuItem>
//                       <MenuItem value="type">Sort by Type</MenuItem>
//                       <MenuItem value="count">Sort by Changes</MenuItem>
//                     </Select>
//                   </FormControl>
//                 </Stack>

//                 <TableContainer
//                   sx={{
//                     maxHeight: 400,
//                     border: "1px solid #1e293b",
//                     borderRadius: 2,
//                     bgcolor: "#0f172a",
//                     transform: "translateZ(0)",
//                     "&::-webkit-scrollbar": { width: 6 },
//                     "&::-webkit-scrollbar-track": { bgcolor: "transparent" },
//                     "&::-webkit-scrollbar-thumb": {
//                       backgroundColor: "#334155",
//                       borderRadius: 3,
//                     },
//                   }}
//                 >
//                   <Table stickyHeader size="small">
//                     <TableHead>
//                       <TableRow>
//                         {[
//                           { label: "S.No", align: "left" },
//                           { label: "Crew ID", align: "left" },
//                           { label: "Name", align: "left" },
//                           { label: "Type", align: "left" },
//                           { label: "Changes", align: "right" },
//                         ].map(({ label, align }) => (
//                           <TableCell
//                             key={label}
//                             align={align}
//                             sx={{
//                               bgcolor: "#1e293b",
//                               color: "#94a3b8",
//                               fontWeight: 700,
//                               fontSize: "0.75rem",
//                               textTransform: "uppercase",
//                               fontFamily: "Montserrat",
//                               borderBottom: "1px solid #334155",
//                               py: 1.5,
//                             }}
//                           >
//                             {label}
//                           </TableCell>
//                         ))}
//                       </TableRow>
//                     </TableHead>
//                     <TableBody>
//                       {filteredAndSortedCrew.length === 0 ? (
//                         <TableRow>
//                           <TableCell
//                             colSpan={5}
//                             align="center"
//                             sx={{
//                               color: "#64748b",
//                               py: 6,
//                               fontFamily: "Montserrat",
//                               fontSize: "0.875rem",
//                               border: "none",
//                             }}
//                           >
//                             No crew members found matching your search.
//                           </TableCell>
//                         </TableRow>
//                       ) : (
//                         filteredAndSortedCrew.map((crew, index) => (
//                           <CrewRow
//                             key={crew.id ?? index}
//                             crew={crew}
//                             index={index}
//                             accentColor={accentColor}
//                           />
//                         ))
//                       )}
//                     </TableBody>
//                   </Table>
//                 </TableContainer>
//               </Box>
//             </>
//           )}
//         </Box>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default memo(CrewListModal);
import { useState, useMemo, useEffect, useCallback, useRef, memo } from "react";
import * as XLSX from "xlsx-js-style";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  TextField,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  Stack,
  Chip,
  Divider,
  Button,
} from "@mui/material";
import { X, Search, Download } from "lucide-react";
import BreakdownTable from "../DrillDown/BreakdownTable";
import { ChartLoader } from "../../Loader/Loader";

// ─────────────────────────────────────────────────────────────────────────────
// Column schemas
//   crew  → bar chart popup:  NO Type column
//   daily → heatmap popup:    HAS Type column (label stays "Type")
// ─────────────────────────────────────────────────────────────────────────────
const COLUMN_SCHEMAS = {
  crew: [
    { key: "index", label: "S.No", align: "left", width: 8 },
    { key: "id", label: "Crew ID", align: "left", width: 15 },
    { key: "name", label: "Name", align: "left", width: 42 },
    {
      key: "count",
      label: "Changes",
      align: "right",
      width: 14,
      accent: true,
      bold: true,
    },
  ],
  daily: [
    { key: "index", label: "S.No", align: "left", width: 8 },
    { key: "id", label: "Crew ID", align: "left", width: 15 },
    { key: "name", label: "Name", align: "left", width: 28 },
    { key: "crewType", label: "Type", align: "left", width: 18 }, // ← always "Type"
    {
      key: "count",
      label: "Changes",
      align: "right",
      width: 14,
      accent: true,
      bold: true,
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Normalise raw API row → crewType always populated
// ─────────────────────────────────────────────────────────────────────────────
const normaliseRow = (row) => ({
  ...row,
  crewType: row.crewType ?? row.CrewType ?? row.crew_type ?? row.type ?? "—",
});

// ─────────────────────────────────────────────────────────────────────────────
// Strip alpha from 8-char hex so xlsx-js-style doesn't choke
// "#ef444466" → "EF4444"
// ─────────────────────────────────────────────────────────────────────────────
const toRGB6 = (color = "#90caf9") => {
  const hex = color.replace("#", "");
  return (hex.length >= 8 ? hex.slice(0, 6) : hex).toUpperCase();
};

// ─────────────────────────────────────────────────────────────────────────────
// Memoized table row
// ─────────────────────────────────────────────────────────────────────────────
const CrewRow = memo(({ row, index, columns, accentColor }) => (
  <TableRow
    hover
    sx={{
      "&:hover": { bgcolor: "rgba(255,255,255,0.02)" },
      bgcolor: "transparent",
      "& .MuiTableCell-root": { borderBottom: "1px solid #1e293b" },
    }}
  >
    {columns.map((col) => {
      const raw = col.key === "index" ? index + 1 : row[col.key];
      const value = raw === undefined || raw === null || raw === "" ? "—" : raw;
      const empty = value === "—";
      return (
        <TableCell
          key={col.key}
          align={col.align}
          sx={{
            color: col.accent
              ? accentColor
              : col.key === "index"
                ? "#64748b"
                : col.key === "id"
                  ? "#f8fafc"
                  : empty
                    ? "#475569"
                    : "#cbd5e1",
            fontWeight: col.bold || col.key === "id" ? 700 : 400,
            fontFamily: "Montserrat",
            py: 1.5,
          }}
        >
          {value}
        </TableCell>
      );
    })}
  </TableRow>
));
CrewRow.displayName = "CrewRow";

// ─────────────────────────────────────────────────────────────────────────────
// Main Modal
// ─────────────────────────────────────────────────────────────────────────────
const CrewListModal = ({ open, onClose, data, icon }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebounced] = useState("");
  const [sortBy, setSortBy] = useState("count");
  const [sortOrder, setSortOrder] = useState("desc");
  const [mounted, setMounted] = useState(false);

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => setDebounced(searchTerm), 250);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Track previous open state to detect fresh opens
  const prevOpenRef = useRef(false);

  // Mount flag + reset controls when dialog opens fresh
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      // Dialog just opened — reset all controls via rAF (external system sync, not cascade)
      const id = requestAnimationFrame(() => {
        setMounted(true);
        setSortBy("count");
        setSortOrder("desc");
        setSearchTerm("");
        setDebounced("");
      });
      prevOpenRef.current = true;
      return () => cancelAnimationFrame(id);
    }
    if (!open && prevOpenRef.current) {
      prevOpenRef.current = false;
      const id = setTimeout(() => setMounted(false), 0);
      return () => clearTimeout(id);
    }
  }, [open]);

  const mode = data?.mode ?? "crew";

  const handleClose = useCallback(() => {
    setSearchTerm("");
    setDebounced("");
    onClose();
  }, [onClose]);

  const handleSortChange = useCallback((e) => {
    const val = e.target.value;
    setSortBy(val);
    setSortOrder(val === "count" ? "desc" : "asc");
  }, []);

  const columns = COLUMN_SCHEMAS[mode] ?? COLUMN_SCHEMAS.crew;
  const basesData = data?.bases ?? null;

  // Normalise once
  const normalisedData = useMemo(
    () => (data?.rawCrewData ?? []).map(normaliseRow),
    [data?.rawCrewData],
  );

  // Filter + sort
  const filteredAndSorted = useMemo(() => {
    const q = debouncedSearch.toLowerCase();

    const result = q
      ? normalisedData.filter((c) => {
          const matchesId = c.id && c.id.toLowerCase().includes(q);
          const matchesName = c.name && c.name.toLowerCase().includes(q);
          // Only search type when the column exists (daily mode)
          const matchesType =
            mode === "daily" &&
            c.crewType &&
            c.crewType !== "—" &&
            c.crewType.toLowerCase().includes(q);
          return matchesId || matchesName || matchesType;
        })
      : normalisedData;

    return [...result].sort((a, b) => {
      let cA, cB;
      switch (sortBy) {
        case "name":
          cA = (a.name || "").toLowerCase();
          cB = (b.name || "").toLowerCase();
          break;
        case "crewType":
          cA = (a.crewType || "").toLowerCase();
          cB = (b.crewType || "").toLowerCase();
          break;
        case "count":
          cA = a.count || 0;
          cB = b.count || 0;
          break;
        default:
          cA = a.id || "";
          cB = b.id || "";
      }
      return sortOrder === "asc" ? (cA > cB ? 1 : -1) : cA < cB ? 1 : -1;
    });
  }, [normalisedData, debouncedSearch, sortBy, sortOrder, mode]);

  // Base breakdown
  const baseBreakdownItems = useMemo(
    () =>
      (basesData || []).map((b) => ({
        label: b.baseName,
        value: b.count,
        percentage: b.percentage.toFixed(1),
      })),
    [basesData],
  );

  // ── Excel Export ──────────────────────────────────────────────────────────
  const handleExportExcel = useCallback(() => {
    if (!data || !filteredAndSorted.length) return;

    const wb = XLSX.utils.book_new();
    const timestamp = new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    const sheetData = [
      [data.title || "Report"],
      [`Generated on: ${timestamp}`],
      [],
      columns.map((c) => (c.key === "index" ? "S.No" : c.label)),
      ...filteredAndSorted.map((row, idx) =>
        columns.map((c) => (c.key === "index" ? idx + 1 : (row[c.key] ?? "-"))),
      ),
    ];

    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    ws["!cols"] = columns.map((c) => ({ wch: c.width || 15 }));
    ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: columns.length - 1 } }];

    const accentRGB = toRGB6(data.color);

    // Title
    ws["A1"].s = {
      font: { bold: true, sz: 16, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: accentRGB } },
      alignment: { horizontal: "center", vertical: "center" },
    };
    // Generated
    if (ws["A2"]) {
      ws["A2"].s = {
        font: { italic: true, sz: 10, color: { rgb: "666666" } },
        alignment: { horizontal: "left", vertical: "center" },
      };
    }
    // Header row (Excel row 4 = array index 3)
    columns.forEach((_, ci) => {
      const cell = `${String.fromCharCode(65 + ci)}4`;
      if (ws[cell]) {
        ws[cell].s = {
          font: { bold: true, color: { rgb: "FFFFFF" }, sz: 11 },
          fill: { fgColor: { rgb: "1E293B" } },
          alignment: { horizontal: "center", vertical: "center" },
          border: {
            top: { style: "thin", color: { rgb: "CCCCCC" } },
            bottom: { style: "thin", color: { rgb: "CCCCCC" } },
            left: { style: "thin", color: { rgb: "CCCCCC" } },
            right: { style: "thin", color: { rgb: "CCCCCC" } },
          },
        };
      }
    });
    // Data rows
    filteredAndSorted.forEach((_, rowIdx) => {
      const rowNum = rowIdx + 5;
      const bgColor = rowIdx % 2 === 0 ? "F9FAFB" : "FFFFFF";
      columns.forEach((col, ci) => {
        const cell = `${String.fromCharCode(65 + ci)}${rowNum}`;
        if (ws[cell]) {
          ws[cell].s = {
            font: { sz: 10, bold: !!col.bold },
            fill: { fgColor: { rgb: bgColor } },
            alignment: {
              horizontal: col.align === "right" ? "center" : "left",
              vertical: "center",
            },
            border: {
              bottom: { style: "thin", color: { rgb: "E5E7EB" } },
              right: { style: "thin", color: { rgb: "E5E7EB" } },
            },
          };
        }
      });
    });

    XLSX.utils.book_append_sheet(wb, ws, "Details");
    const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    XLSX.writeFile(
      wb,
      `${(data.title || "Report").replace(/\s+/g, "_")}_${ts}.xlsx`,
    );
  }, [data, filteredAndSorted, columns]);

  if (!data) return null;

  const accentColor = data.color || "#90caf9";
  const accentBg = `${accentColor}15`;
  const tableTitle =
    data.tableTitle ??
    (mode === "daily" ? "Crew on this Day" : "Crew in this Range");

  // Sort options: only show "Sort by Type" when the type column is visible (daily mode)
  const sortOptions = [
    { value: "id", label: "Sort by ID" },
    { value: "name", label: "Sort by Name" },
    ...(mode === "daily" ? [{ value: "crewType", label: "Sort by Type" }] : []),
    { value: "count", label: "Sort by Changes" },
  ];

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      keepMounted={false}
      TransitionProps={{ unmountOnExit: true }}
      transitionDuration={{ enter: 150, exit: 100 }}
      PaperProps={{
        sx: {
          bgcolor: "#0f172a",
          color: "#e2e8f0",
          borderRadius: 3,
          border: `1px solid ${accentColor}40`,
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.8)",
          overflow: "hidden",
          backgroundImage: "none",
          maxHeight: "85vh",
        },
      }}
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <DialogTitle
        sx={{
          p: 2,
          bgcolor: accentBg,
          display: "flex",
          alignItems: "center",
          gap: 3,
          borderBottom: `1px solid ${accentColor}30`,
          flexShrink: 0,
        }}
      >
        {icon && (
          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 2.5,
              bgcolor: accentColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 0 15px ${accentColor}60`,
            }}
          >
            {icon}
          </Box>
        )}

        <Box sx={{ flex: 1 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              fontFamily: "Montserrat",
              color: "#F8FAFC",
              mb: 0.5,
            }}
          >
            {data.title}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                fontFamily: "Montserrat",
                color: accentColor,
                lineHeight: 1,
              }}
            >
              {data.currentValue}
              {data.unit}
            </Typography>
            {data.subtitle && (
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Montserrat",
                  color: "#7588A3",
                  fontWeight: 500,
                }}
              >
                {data.subtitle}
              </Typography>
            )}
          </Box>
        </Box>

        <IconButton
          onClick={handleClose}
          size="small"
          sx={{
            color: "#94a3b8",
            bgcolor: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            "&:hover": { bgcolor: "rgba(255,255,255,0.1)", color: "#ffffff" },
          }}
        >
          <X size={22} />
        </IconButton>
      </DialogTitle>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <DialogContent
        sx={{
          p: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            p: 3,
            display: "flex",
            flexDirection: "column",
            gap: 4,
            WebkitOverflowScrolling: "touch",
            willChange: "scroll-position",
            "&::-webkit-scrollbar": { width: 8 },
            "&::-webkit-scrollbar-track": { bgcolor: "#0f172a" },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "#334155",
              borderRadius: 4,
            },
          }}
        >
          {!mounted ? (
            <ChartLoader />
          ) : (
            <>
              {data.breakdowns?.map((bd, idx) => (
                <Box key={idx} sx={{ mb: 4 }}>
                  <BreakdownTable
                    title={bd.title}
                    items={bd.items}
                    accentColor={accentColor}
                  />
                </Box>
              ))}

              {baseBreakdownItems.length > 0 && (
                <BreakdownTable
                  title="By Base"
                  items={baseBreakdownItems}
                  accentColor={accentColor}
                />
              )}

              <Divider sx={{ borderColor: "#1e293b" }} />

              {/* ── Crew Table Section ──────────────────────────────────────── */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {/* Title bar */}
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  mb={1}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 700,
                      fontFamily: "Montserrat",
                      color: "#f1f5f9",
                      borderLeft: `4px solid ${accentColor}`,
                      pl: 1.5,
                    }}
                  >
                    {tableTitle}
                  </Typography>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Download size={16} />}
                      onClick={handleExportExcel}
                      disabled={filteredAndSorted.length === 0}
                      sx={{
                        bgcolor: accentColor,
                        color: "#fff",
                        fontFamily: "Montserrat",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        textTransform: "none",
                        px: 2,
                        py: 0.5,
                        "&:hover": { bgcolor: accentColor, opacity: 0.85 },
                        "&:disabled": { bgcolor: "#334155", color: "#64748b" },
                      }}
                    >
                      Export Excel
                    </Button>
                    <Chip
                      label={`Total: ${filteredAndSorted.length}`}
                      size="small"
                      sx={{
                        bgcolor: "#1e293b",
                        color: accentColor,
                        fontWeight: 600,
                        fontSize: "0.75rem",
                      }}
                    />
                  </Stack>
                </Stack>

                {/* Search + sort */}
                <Stack direction="row" spacing={2} mb={1}>
                  <TextField
                    fullWidth
                    variant="outlined"
                    size="small"
                    placeholder={
                      mode === "daily"
                        ? "Search by ID, Name or Type..."
                        : "Search by ID or Name..."
                    }
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    inputProps={{ autoComplete: "off" }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search size={18} color="#7588A3" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        bgcolor: "#1e293b",
                        color: "#f0f0f0",
                        fontFamily: "Montserrat",
                        fontSize: "0.875rem",
                        "& fieldset": { borderColor: "#334155" },
                        "&:hover fieldset": { borderColor: "#475569" },
                        "&.Mui-focused fieldset": { borderColor: accentColor },
                      },
                    }}
                  />

                  <FormControl sx={{ minWidth: 180 }}>
                    <Select
                      value={sortBy}
                      onChange={handleSortChange}
                      size="small"
                      sx={{
                        bgcolor: "#1e293b",
                        color: "#f8fafc",
                        fontFamily: "Montserrat",
                        fontSize: "0.875rem",
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#334155",
                        },
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#475569",
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: accentColor,
                        },
                      }}
                    >
                      {sortOptions.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Stack>

                {/* Table */}
                <TableContainer
                  sx={{
                    maxHeight: 400,
                    border: "1px solid #1e293b",
                    borderRadius: 2,
                    bgcolor: "#0f172a",
                    transform: "translateZ(0)",
                    "&::-webkit-scrollbar": { width: 6 },
                    "&::-webkit-scrollbar-track": { bgcolor: "transparent" },
                    "&::-webkit-scrollbar-thumb": {
                      backgroundColor: "#334155",
                      borderRadius: 3,
                    },
                  }}
                >
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        {columns.map((col) => (
                          <TableCell
                            key={col.key}
                            align={col.align}
                            sx={{
                              bgcolor: "#1e293b",
                              color: "#94a3b8",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                              textTransform: "uppercase",
                              fontFamily: "Montserrat",
                              borderBottom: "1px solid #334155",
                              py: 1.5,
                            }}
                          >
                            {col.key === "index" ? "S.No" : col.label}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredAndSorted.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={columns.length}
                            align="center"
                            sx={{
                              color: "#64748b",
                              py: 6,
                              fontFamily: "Montserrat",
                              fontSize: "0.875rem",
                              border: "none",
                            }}
                          >
                            No crew members found matching your search.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredAndSorted.map((row, index) => (
                          <CrewRow
                            key={row.id ?? index}
                            row={row}
                            index={index}
                            columns={columns}
                            accentColor={accentColor}
                          />
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default memo(CrewListModal);
