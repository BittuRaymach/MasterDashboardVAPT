// CostHeatmap.jsx
import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import DrillDownModal from "../DrillDown/DrillDownModal";
import { BadgeDollarSign } from "lucide-react";

const CostHeatmap = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCellData, setSelectedCellData] = useState(null);

  const bases = ["DEL", "BOM", "COK", "BLR", "HYD"];
  const data = [
    { b737: 12, a320f: 8 },
    { b737: 15, a320f: 6 },
    { b737: 10, a320f: 7 },
    { b737: 14, a320f: 9 },
    { b737: 9, a320f: 5 },
  ];

  // Example hours variance per cell (you can make this dynamic later)
  const hoursVarianceMap = {
    "DEL-B737": 180,
    "DEL-A320F": 120,
    "BOM-B737": 210,
    "BOM-A320F": 90,
    "COK-B737": 150,
    "COK-A320F": 105,
    "BLR-B737": 195,
    "BLR-A320F": 135,
    "HYD-B737": 135,
    "HYD-A320F": 75,
  };

  const getHeatColor = (value) => {
    if (value >= 14) return "#7f1d1d";
    if (value >= 13) return "#991b1b";
    if (value >= 12) return "#b91c1c";
    if (value >= 11) return "#dc2626";
    if (value >= 10) return "#c2410c";
    if (value >= 9) return "#ea580c";
    if (value >= 8) return "#f97316";
    if (value >= 7) return "#fb923c";
    if (value >= 6) return "#fbbf24";
    return "#ca8a04";
  };

  const handleCellClick = (base, fleet, value) => {
    const key = `${base}-${fleet}`;
    const hoursVariance = hoursVarianceMap[key] || 100; // fallback

    const cell = { base, fleet, value, hoursVariance };

    const drillData = {
      title: `${cell.base} · ${cell.fleet}`,
      subtitle: "Detailed cost breakdown for this base-fleet combination",
      currentValue: `+${cell.value}`,
      unit: "% overrun",
      breakdowns: [
        {
          title: "Cost Breakdown",
          items: [
            { label: "Hours Variance", value: `+${cell.hoursVariance} hrs` },
            { label: "Cost per Hour", value: "₹17,400" },
            {
              label: "Total Overrun",
              value: `₹${((cell.hoursVariance * 17400) / 10000000).toFixed(2)} Cr`,
            },
          ],
        },
        {
          title: "By Rank",
          items: [
            {
              label: "Captain",
              value: Math.round(cell.hoursVariance * 0.35),
              percentage: 35,
            },
            {
              label: "First Officer",
              value: Math.round(cell.hoursVariance * 0.28),
              percentage: 28,
            },
            {
              label: "Sr. Cabin Crew",
              value: Math.round(cell.hoursVariance * 0.22),
              percentage: 22,
            },
            {
              label: "Cabin Crew",
              value: Math.round(cell.hoursVariance * 0.15),
              percentage: 15,
            },
          ],
        },
      ],
      contributors: {
        title: "Crew with Highest Variance",
        items: [
          { rank: 1, name: "CREW-2341", value: "+18 hrs", subLabel: "Captain" },
          {
            rank: 2,
            name: "CREW-5623",
            value: "+15 hrs",
            subLabel: "First Officer",
          },
          { rank: 3, name: "CREW-8912", value: "+12 hrs", subLabel: "Captain" },
        ],
      },
    };

    setSelectedCellData(drillData);
    setModalOpen(true);
  };

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          bgcolor: "#0f172a",
          borderRadius: "16px",
          overflow: "hidden",
          fontFamily: "Montserrat, sans-serif",
        }}
      >
        <Box sx={{ p: { xs: 3, md: 2 }, borderBottom: "1px solid #1e293b" }}>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{
              color: "#f1f5f9",
              letterSpacing: "-0.4px",
              fontFamily: "Montserrat",
            }}
          >
            Cost Impact Heatmap
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "#94a3b8",
              mt: 0.75,
              fontWeight: 500,
              fontFamily: "Montserrat",
            }}
          >
            Cost variance by Base × Fleet (% deviation from plan)
          </Typography>
        </Box>

        <Box sx={{ p: { xs: 2, md: 4 }, overflowX: "auto" }}>
          <TableContainer>
            <Table
              sx={{
                minWidth: 580,
                borderCollapse: "separate",
                borderSpacing: "0 8px",
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ bgcolor: "transparent", border: "none" }} />
                  <TableCell
                    align="center"
                    sx={{
                      bgcolor: "#1e293b",
                      color: "#e2e8f0",
                      fontWeight: 600,
                      fontFamily: "Montserrat",
                      py: 1.5,
                      borderTopLeftRadius: "8px",
                      borderBottomLeftRadius: "8px",
                    }}
                  >
                    B737
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      bgcolor: "#1e293b",
                      color: "#e2e8f0",
                      fontWeight: 600,
                      fontFamily: "Montserrat",
                      py: 1.5,
                      borderTopRightRadius: "8px",
                      borderBottomRightRadius: "8px",
                    }}
                  >
                    A320F
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {bases.map((base, idx) => (
                  <TableRow key={base} sx={{ bgcolor: "#0f172a" }}>
                    <TableCell
                      sx={{
                        color: "#cbd5e1",
                        fontWeight: 600,
                        fontFamily: "Montserrat",
                        py: 2.5,
                        pl: 3,
                        borderTopLeftRadius: "8px",
                        borderBottomLeftRadius: "8px",
                      }}
                    >
                      {base}
                    </TableCell>

                    <TableCell
                      align="center"
                      onClick={() =>
                        handleCellClick(base, "B737", data[idx].b737)
                      }
                      sx={{
                        bgcolor: getHeatColor(data[idx].b737),
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: "1.15rem",
                        fontFamily: "Montserrat",
                        py: 2.5,
                        borderRadius: "8px 0 0 8px",
                        cursor: "pointer",
                        "&:hover": {
                          filter: "brightness(1.15)",
                          transform: "scale(1.03)",
                          transition: "all 0.2s",
                        },
                      }}
                    >
                      +{data[idx].b737}%
                    </TableCell>

                    <TableCell
                      align="center"
                      onClick={() =>
                        handleCellClick(base, "A320F", data[idx].a320f)
                      }
                      sx={{
                        bgcolor: getHeatColor(data[idx].a320f),
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: "1.15rem",
                        fontFamily: "Montserrat",
                        py: 2.5,
                        borderRadius: "0 8px 8px 0",
                        cursor: "pointer",
                        "&:hover": {
                          filter: "brightness(1.15)",
                          transform: "scale(1.03)",
                          transition: "all 0.2s",
                        },
                      }}
                    >
                      +{data[idx].a320f}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Legend */}
          <Box
            sx={{
              mt: 4,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 4,
              flexWrap: "wrap",
              color: "#94a3b8",
              fontSize: "0.875rem",
              fontFamily: "Montserrat",
              fontWeight: 500,
            }}
          >
            <Typography fontFamily="Montserrat">Low Overrun</Typography>
            <Box sx={{ display: "flex", gap: 0.5 }}>
              <Box
                sx={{
                  width: 24,
                  height: 12,
                  bgcolor: "#fbbf24",
                  borderRadius: "4px 0 0 4px",
                }}
              />
              <Box sx={{ width: 24, height: 12, bgcolor: "#f97316" }} />
              <Box sx={{ width: 24, height: 12, bgcolor: "#ea580c" }} />
              <Box
                sx={{
                  width: 24,
                  height: 12,
                  bgcolor: "#dc2626",
                  borderRadius: "0 4px 4px 0",
                }}
              />
            </Box>
            <Typography fontFamily="Montserrat">High Overrun</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Drill-down Modal – only render when data exists */}
      {modalOpen && selectedCellData && (
        <DrillDownModal
          open={modalOpen}
          onOpenChange={(open) => {
            setModalOpen(open);
            if (!open) setSelectedCellData(null);
          }}
          data={selectedCellData}
          icon={<BadgeDollarSign size={24} />}
        />
      )}
    </>
  );
};

export default CostHeatmap;
