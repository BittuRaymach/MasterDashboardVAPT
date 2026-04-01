import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import { X, ChevronDown, Info } from "lucide-react";
import FormulaDisplay from "./FormulaDisplay";
import BreakdownTable from "./BreakdownTable";
import ContributorList from "./ContributorList";

const DrillDownModal = ({
  open,
  onOpenChange,
  data,
  icon,
}) => {
  const [rawDataOpen, setRawDataOpen] = useState(false);

  if (!data) return null;

  // Determine accent color based on config
  const accentColor = data.iconColor || "#f97316";
  const accentBg = `${accentColor}15`;

  return (
    <Dialog
      open={open}
      onClose={() => onOpenChange(false)}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: "#0f172a", // Main dark bg
          color: "#e2e8f0",
          borderRadius: 3,
          border: `1px solid ${accentColor}`,
          boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.8)`,
          overflow: "hidden",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          p: 1,
          bgcolor: accentBg,
          display: "flex",
          alignItems: "center",
          gap: 3,
          borderBottom: `1px solid ${accentColor}30`,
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
          <Typography variant="h5" sx={{ fontWeight: 700, fontFamily: "Montserrat", color: "#F8FAFC", mb: 0.5 }}>
            {data.title}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, fontFamily: "Montserrat", color: accentColor, lineHeight: 1 }}
            >
              {data.currentValue}
              {data.unit}
            </Typography>
            {data.subtitle && (
              <Typography variant="body2" sx={{ fontFamily: "Montserrat", color: "#7588A3", fontWeight: 500 }}>
                {data.subtitle}
              </Typography>
            )}
          </Box>
        </Box>

        <IconButton
          onClick={() => onOpenChange(false)}
          size="small"
          sx={{
            color: "#94a3b8",
            bgcolor: "rgba(255,255,255,0.05)",
            border: `1px solid rgba(180, 138, 20, 0.55)`,
            "&:hover": { bgcolor: "rgba(255,255,255,0.1)", color: "#ffffff" },
          }}
        >
          <X size={22} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Divider sx={{ borderColor: "#1e293b" }} />
        <Box
          sx={{
            maxHeight: "calc(85vh - 140px)",
            overflowY: "auto",
            p: 3,
            "&::-webkit-scrollbar": { width: 8 },
            "&::-webkit-scrollbar-track": { bgcolor: "#0f172a" },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "#334155",
              borderRadius: 4,
            },
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>

            
            {/* Formula Section */}
            {data.formula && (
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
                  <Info size={18} color="#7588A3" strokeWidth={2.5} />
                  <Typography variant="body" sx={{ color: "#7588A3", fontFamily: "Montserrat" }}>
                    How this is calculated
                  </Typography>
                </Box>
                <FormulaDisplay formula={data.formula} accentColor={accentColor} />
              </Box>
            )}

            <Divider sx={{ borderColor: "#1e293b" }} />

            {/* Breakdowns */}
            {data.breakdowns?.map((breakdown, index) => (
              <BreakdownTable
                key={index}
                title={breakdown.title}
                items={breakdown.items}
                accentColor={accentColor}
              />
            ))}

            {/* Contributors / Top 5 */}
            {data.contributors && (
              <ContributorList
                title={data.contributors.title}
                items={data.contributors.items}
                accentColor={accentColor}
              />
            )}

             {/* Raw Data Accordion */}
             {data.rawData && (
              <Accordion
                expanded={rawDataOpen}
                onChange={(_, expanded) => setRawDataOpen(expanded)}
                sx={{
                  bgcolor: "transparent",
                  border: `1px solid #f59f0b6e`,
                  borderRadius: 2,
                  boxShadow: "none",
                  "&:before": { display: "none" },
                }}
              >
                <AccordionSummary
                  expandIcon={<ChevronDown color={accentColor} size={20} />}
                  sx={{
                    // bgcolor: "#1e293b",
                    minHeight: 48,
                    "& .MuiAccordionSummary-content": { margin: "12px 0" },
                  }}
                >
                  <Typography variant="body1" sx={{ fontWeight: 600, fontFamily: "Montserrat", color: "#e2e8f0", ml: 1 }}>
                    {data.rawData.title}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 0, borderTop: "1px solid #334155" }}>
                  <Box sx={{ overflowX: "auto" }}>
                    <Table size="small" sx={{ bgcolor: "#0f172a" }}>
                      <TableHead>
                        <TableRow sx={{ fontFamily: "Montserrat", bgcolor: "#1e293b" }}>
                          {data.rawData.headers.map((header, idx) => (
                            <TableCell
                              key={idx}
                              sx={{
                                fontWeight: 700,
                                color: "#94a3b8",
                                textTransform: "uppercase",
                                fontSize: "0.75rem",
                                fontFamily: "Montserrat",
                                letterSpacing: "0.05em",
                                py: 1.5,
                              }}
                            >
                              {header}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.rawData.rows.map((row, rowIdx) => (
                          <TableRow
                            key={rowIdx}
                            hover
                            sx={{ "&:hover": { fontFamily: "Montserrat", bgcolor: "rgba(255,255,255,0.02)" } }}
                          >
                            {row.map((cell, cellIdx) => (
                              <TableCell
                                key={cellIdx}
                                sx={{
                                  color: "#cbd5e1",
                                  fontWeight: cellIdx === row.length - 1 ? 600 : 400,
                                  py: 1.5,
                                  borderBottom: "1px solid #1e293b",
                                  fontFamily: "Montserrat",
                                }}
                              >
                                {cell}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Box>
                </AccordionDetails>
              </Accordion>
            )}
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default DrillDownModal;