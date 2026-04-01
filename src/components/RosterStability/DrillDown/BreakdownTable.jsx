import { Box, Typography, Chip } from "@mui/material";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const BreakdownTable = ({ title, items, accentColor }) => {
  const TrendIcon = ({ trend }) => {
    if (!trend) return null;
    const Icon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
    const color = trend === "up" ? "#22c55e" : trend === "down" ? "#ef4444" : "#94a3b8";

    return <Icon size={16} color={color} strokeWidth={2.5} />;
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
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
        {title}
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {items.map((item, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: 2,
              py: 1.5,
              borderRadius: 2,
              bgcolor: "#1e293b",
              border: "1px solid transparent",
              transition: "all 0.2s",
              "&:hover": {
                borderColor: "#334155",
                bgcolor: "#252f40",
              },
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2.5, minWidth: 0 }}>
              {/* Color Dot */}
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  bgcolor: item.color || accentColor,
                  flexShrink: 0,
                  boxShadow: `0 0 8px ${item.color || accentColor}80`,
                }}
              />
              <Typography variant="body2" sx={{ fontWeight: 500, fontFamily: "Montserrat", color: "#e2e8f0" }}>
                {item.label}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography variant="body1" sx={{ fontWeight: 700, fontFamily: "Montserrat", color: "#f8fafc" }}>
                {item.value}
              </Typography>
              
              {item.percentage !== undefined && (
                <Chip
                  label={`${item.percentage}%`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.7rem",
                    fontFamily: "Montserrat",
                    bgcolor: "rgba(255,255,255,0.05)",
                    color: "#94a3b8",
                    fontWeight: 600,
                    ".MuiChip-label": { px: 1 },
                  }}
                />
              )}
              
              <TrendIcon trend={item.trend} />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default BreakdownTable;