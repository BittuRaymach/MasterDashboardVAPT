import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  Tooltip as MuiTooltip,
} from "@mui/material";
import { CalendarDays } from "lucide-react";

// const COLOR_LOW = "#4caf5026";
const COLOR_MED_LOW = "#66bb6a66";
const COLOR_MED_HIGH = "#ff980066";
const COLOR_HIGH = "#d32f2f66";

const cardSx = {
  bgcolor: "#0f141b",
  border: "1px solid #333",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  cursor: "pointer",
  transition: "all 0.2s",
  "&:hover": { bgcolor: "#141a24" },
};

// Skeleton cell shown while loading
const SkeletonCell = () => (
  <Box
    sx={{
      aspectRatio: "1",
      borderRadius: "4px",
      bgcolor: "#1e293b",
      animation: "pulse 1.5s ease-in-out infinite",
      "@keyframes pulse": {
        "0%, 100%": { opacity: 1 },
        "50%": { opacity: 0.4 },
      },
    }}
  />
);

const DailyChangeVolumeChart = ({
  heatmapData = [],
  onDayClick,
  isLoading = false, // ← new prop: pass Redux loading state from parent
}) => {
  return (
    <Card sx={cardSx}>
      <CardContent sx={{ flex: 1, pb: 2 }}>
        {/* Header */}
        <Stack direction="row" alignItems="center" spacing={1.5} mb={1}>
          <CalendarDays size={20} color="#90caf9" />
          <Typography
            variant="h6"
            color="#f0f0f0"
            sx={{ fontFamily: "Montserrat" }}
          >
            Daily Change Volume
          </Typography>
        </Stack>
        <Typography
          variant="body2"
          color="#aaa"
          mb={1}
          sx={{ fontFamily: "Montserrat" }}
        >
          Change intensity by day of month
        </Typography>

        {/* Grid */}
        <Box sx={{ width: "100%", maxWidth: 450, mx: "auto", mt: 0.5, mb: 2 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "6px",
            }}
          >
            {isLoading
              ? // Loading state: 31 skeleton cells
                Array.from({ length: 31 }).map((_, i) => (
                  <SkeletonCell key={i} />
                ))
              : // Loaded state: real heatmap cells
                heatmapData.map((d) => (
                  <MuiTooltip
                    key={d.day}
                    title={`Day ${d.day}: ${d.changes} changes`}
                    arrow
                  >
                    <Box
                      onClick={() => onDayClick?.(d)}
                      sx={{
                        aspectRatio: "1",
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1rem",
                        fontWeight: 600,
                        bgcolor: d.color,
                        color: "#eee",
                        transition: "all 0.15s",
                        fontFamily: "Montserrat",
                        cursor: d.changes > 0 ? "pointer" : "default",
                        "&:hover":
                          d.changes > 0
                            ? {
                                transform: "scale(1.12)",
                                outline: "2px solid #90caf9",
                                outlineOffset: -1,
                              }
                            : {},
                      }}
                    >
                      {d.day}
                    </Box>
                  </MuiTooltip>
                ))}
          </Box>
        </Box>

        {/* Legend */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mt={1}
          sx={{ color: "#aaa", fontSize: "0.75rem", fontFamily: "Montserrat" }}
        >
          <Typography variant="caption">Low</Typography>
          <Stack direction="row" spacing={0.5}>
            {/* <Box width={16} height={12} borderRadius={1} bgcolor={COLOR_LOW} /> */}
            <Box width={16} height={12} borderRadius={1} bgcolor={COLOR_HIGH} />
            <Box
              width={16}
              height={12}
              borderRadius={1}
              bgcolor={COLOR_MED_HIGH}
            />
            <Box
              width={16}
              height={12}
              borderRadius={1}
              bgcolor={COLOR_MED_LOW}
            />
          </Stack>
          <Typography variant="caption">High</Typography>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default DailyChangeVolumeChart;
