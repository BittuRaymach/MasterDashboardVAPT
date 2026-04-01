import { Box, Typography, Avatar } from "@mui/material";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const ContributorList = ({ title, items, accentColor }) => {
  const TrendIcon = ({ trend }) => {
    if (!trend) return null;
    const Icon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
    const color = trend === "up" ? "#22c55e" : trend === "down" ? "#ef4444" : "#94a3b8";
    return <Icon size={14} color={color} strokeWidth={3} />;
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
        {items.map((item) => (
          <Box
            key={item.rank}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              px: 2,
              py: 1.5,
              borderRadius: 2,
              bgcolor: "transparent",
              border: "1px solid #1e293b",
              transition: "background 0.2s",
              "&:hover": { bgcolor: "#1e293b", borderColor: "#334155" },
            }}
          >
            {/* Rank Badge */}
            <Avatar
              sx={{
                width: 28,
                height: 28,
                fontSize: "0.85rem",
                fontWeight: 700,
                fontFamily: "Montserrat",
                bgcolor: item.rank <= 10 ? accentColor : "#334155",
                color: item.rank <= 10 ? "#ffffff" : "#94a3b8",
              }}
            >
              {item.rank}
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: "Montserrat", color: "#e2e8f0" }} noWrap>
                {item.name}
              </Typography>
              {item.subLabel && (
                <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.75rem", fontFamily: "Montserrat", }}>
                  {item.subLabel}
                </Typography>
              )}
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: "Montserrat", color: accentColor }}>
                {item.value}
              </Typography>
              <TrendIcon trend={item.trend} />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default ContributorList;