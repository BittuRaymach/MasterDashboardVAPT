import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Tooltip,
} from "@mui/material";
import {
  Clock,
  DollarSign,
  Target,
  TrendingDown,
} from "lucide-react";
import DrillDownModal from "../DrillDown/DrillDownModal";

const ProductivityKPIStrip = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDrillData, setSelectedDrillData] = useState(null);
  const [selectedIcon, setSelectedIcon] = useState(null);

  const kpis = [
    {
      title: "Planned vs Actual Utilization",
      value: "87.3%",
      delta: "-4.8%",
      deltaDirection: "down",
      isPositive: false,
      icon: <Target size={18} />,
      drillData: {
        title: "Planned vs Actual Utilization",
        subtitle: "Ratio of actual crew flying hours to planned hours",
        currentValue: "87.3",
        unit: "%",
        formula: {
          components: [
            { label: "Actual Hours", value: "11,160", highlight: true },
            { label: "Planned Hours", value: "13,000" },
          ],
          operator: "divide",
          result: "87.3%",
        },
        breakdowns: [
          {
            title: "By Base",
            items: [
              { label: "DEL - Delhi", value: "89.2%", trend: "up" },
              { label: "BOM - Mumbai", value: "88.1%", trend: "neutral" },
              { label: "BLR - Bangalore", value: "86.5%", trend: "down" },
              { label: "COK - Kochi", value: "84.8%", trend: "down" },
              { label: "HYD - Hyderabad", value: "86.2%", trend: "up" },
            ],
          },
          {
            title: "By Fleet",
            items: [
              { label: "B737", value: "88.5%", percentage: 62 },
              { label: "A320F", value: "85.8%", percentage: 38 },
            ],
          },
        ],
      },
    },
    {
      title: "Net Productivity Impact",
      value: "-1,840 hrs",
      delta: "Loss",
      deltaDirection: "down",
      isPositive: false,
      icon: <TrendingDown size={18} />,
      drillData: {
        title: "Net Productivity Impact",
        subtitle: "Net difference between planned and actual flying hours",
        currentValue: "-1,840",
        unit: " hrs",
        breakdowns: [
          {
            title: "Gains",
            items: [
              { label: "Recovery Flying", value: "+280 hrs", color: "hsl(142 70% 45%)" },
            ],
          },
          {
            title: "Losses",
            items: [
              { label: "Sick Impact", value: "-680 hrs", color: "hsl(0 72% 51%)" },
              { label: "Ops Disruptions", value: "-520 hrs", color: "hsl(0 72% 51%)" },
              { label: "Weather Cancellations", value: "-380 hrs", color: "hsl(0 72% 51%)" },
              { label: "Crew Shortage", value: "-340 hrs", color: "hsl(0 72% 51%)" },
              { label: "Training Overrun", value: "-200 hrs", color: "hsl(38 92% 50%)" },
            ],
          },
        ],
      },
    },
    {
      title: "Estimated Cost Impact",
      value: "~₹3.2Cr",
      delta: "Overrun",
      deltaDirection: "down",
      isPositive: false,
      icon: <DollarSign size={18} />,
      drillData: {
        title: "Estimated Cost Impact",
        subtitle: "Financial impact of productivity variance",
        currentValue: "~₹3.2",
        unit: "Cr",
        formula: {
          components: [
            { label: "Lost Hours", value: "1,840" },
            { label: "Avg Cost/Hr", value: "₹17,400", highlight: true },
          ],
          operator: "multiply",
          result: "₹3.2 Cr",
        },
        breakdowns: [
          {
            title: "By Fleet",
            items: [
              { label: "B737", value: "₹1.9 Cr", percentage: 59 },
              { label: "A320F", value: "₹1.3 Cr", percentage: 41 },
            ],
          },
          {
            title: "By Cost Category",
            items: [
              { label: "Crew Overtime", value: "₹1.2 Cr", percentage: 38 },
              { label: "Replacement Crew", value: "₹0.9 Cr", percentage: 28 },
              { label: "Flight Delays", value: "₹0.7 Cr", percentage: 22 },
              { label: "Other", value: "₹0.4 Cr", percentage: 12 },
            ],
          },
        ],
      },
    },
    {
      title: "Standby Utilization",
      value: "54%",
      delta: "-12%",
      deltaDirection: "down",
      isPositive: false,
      icon: <Clock size={18} />,
      drillData: {
        title: "Standby Utilization",
        subtitle: "Percentage of standby crew deployed productively",
        currentValue: "54",
        unit: "%",
        formula: {
          components: [
            { label: "Deployed Standby", value: 162, highlight: true },
            { label: "Total Standby", value: 300 },
          ],
          operator: "divide",
          result: "54%",
        },
        breakdowns: [
          {
            title: "By Base",
            items: [
              { label: "DEL - Delhi", value: "62%", trend: "up" },
              { label: "BOM - Mumbai", value: "58%", trend: "neutral" },
              { label: "BLR - Bangalore", value: "52%", trend: "down" },
              { label: "COK - Kochi", value: "48%", trend: "down" },
              { label: "HYD - Hyderabad", value: "50%", trend: "neutral" },
            ],
          },
          {
            title: "Non-Deployment Reasons",
            items: [
              { label: "No Requirement", value: 82, percentage: 59 },
              { label: "Crew Mismatch", value: 32, percentage: 23 },
              { label: "Timing Issues", value: 18, percentage: 13 },
              { label: "Other", value: 6, percentage: 5 },
            ],
          },
        ],
      },
    },
  ];

  const handleKpiClick = (kpi) => {
    setSelectedDrillData(kpi.drillData);
    setSelectedIcon(kpi.icon);
    setModalOpen(true);
  };

  return (
    <>
      <Box>
        <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
          {kpis.map((kpi, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Tooltip
                title={
                  <Box sx={{ p: 1, maxWidth: 250 }}>
                    <Typography
                      variant="body2"
                      fontFamily="Montserrat"
                      sx={{ fontWeight: 500, mb: 0.5 }}
                    >
                      {kpi.tooltip?.meaning || kpi.drillData.subtitle}
                    </Typography>
                    <Typography
                      variant="caption"
                      fontFamily="Montserrat"
                      sx={{ color: "#7588A3" }}
                    >
                      {kpi.tooltip?.importance || "Click for detailed breakdown"}
                    </Typography>
                  </Box>
                }
                arrow
                placement="bottom"
                componentsProps={{
                  tooltip: {
                    sx: {
                      bgcolor: "#0F1729",
                      color: "#F8FAFC",
                      border: "1px solid",
                      borderColor: "divider",
                      fontFamily: "Montserrat",
                      boxShadow: 3,
                      "& .MuiTooltip-arrow": {
                        color: "background.paper",
                        "&:before": { border: "1px solid", borderColor: "divider" },
                      },
                    },
                  },
                }}
              >
                <Paper
                  elevation={0}
                  onClick={() => handleKpiClick(kpi)}
                  sx={{
                    p: 1.4,
                    bgcolor: "#1e293b",
                    borderRadius: "12px",
                    overflow: "hidden",
                    borderLeft: `5px solid #F59F0A`,
                    transition: "all 0.2s ease",
                    cursor: "pointer",
                    "&:hover": {
                      bgcolor: "#253549",
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 16px rgba(0,0,0,0.2)",
                    },
                  }}
                >
                  <Box sx={{ position: "relative", zIndex: 1, height: "100%" }}>
                    {/* Header row - icon + delta */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2.5,
                      }}
                    >
                      {/* Icon wrapper */}
                      <Box
                        sx={{
                          p: 0.5,
                          bgcolor: "rgba(245, 159, 10, 0.1)",
                          borderRadius: 2,
                          color: "#F59F0A",
                          border: "1px solid rgba(245, 159, 10, 0.25)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {kpi.icon}
                      </Box>

                      {/* Delta badge */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.6,
                          px: 1.4,
                          py: 0.4,
                          bgcolor: "rgba(245, 159, 10, 0.1)",
                          color: "#F59F0A",
                          borderRadius: "999px",
                          fontSize: "0.79rem",
                          fontWeight: 600,
                          fontFamily: "Montserrat",
                          border: "1px solid rgba(245, 159, 10, 0.3)",
                        }}
                      >
                        <TrendingDown sx={{ width: 10, height: 10 }} />
                        <span>{kpi.delta}</span>
                      </Box>
                    </Box>

                    {/* Title */}
                    <Typography
                      variant="body2"
                      sx={{
                        color: "#7588A3",
                        fontSize: "0.84rem",
                        fontWeight: 500,
                        mb: 1.5,
                        pl: "6px",
                        fontFamily: "Montserrat",
                      }}
                    >
                      {kpi.title}
                    </Typography>

                    {/* Main Value */}
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 700,
                        fontSize: { xs: "1.5rem", sm: "1.7rem", md: "1.9rem" },
                        color: "#F8FAFC",
                        letterSpacing: "-0.02em",
                        pl: "6px",
                        fontFamily: "Montserrat",
                      }}
                    >
                      {kpi.value}
                    </Typography>
                  </Box>
                </Paper>
              </Tooltip>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Drill-down Modal */}
      <DrillDownModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        data={selectedDrillData}
        icon={selectedIcon}
      />
    </>
  );
};

export default ProductivityKPIStrip;