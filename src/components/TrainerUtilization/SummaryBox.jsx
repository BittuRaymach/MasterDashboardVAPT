import { Paper, Typography, Box } from "@mui/material";
import { Activity, Clock, Users, Plane, Gauge, AlertTriangle, Shield, Zap, TrendingUp, Clock4 } from "lucide-react";
import CountUp from "react-countup";

// Icon mapping based on title
const iconMap = {
  "Trainers HC": Users,
  "Zero Trg Hrs HC": Clock,
  "SIM": Gauge,
  "FLT": Plane,
  "TRG Total": Activity,
  "Critical": AlertTriangle,
  "Non Critical": Shield,
  "Non Trg FLT": Zap,
  "Total": TrendingUp,
  "DH": Clock4,
  "Avg Total": TrendingUp,
  "Avg DH": Clock4,
};

const SummaryBox = ({ title, count }) => {
  const Icon = iconMap[title] || Activity; // Default to Activity icon if title not found

  return (
    <Paper
      elevation={3}
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        p: 1,
        height: { xs: 100, sm: 110 },
        width: { xs: 200, sm: 250 },
        borderRadius: 2,
        background: "transparent",
        boxShadow: "none",
        border: "2px solid rgba(226, 0, 26, 0.8)", // Consistent with CCSummaryBox
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        "&:hover": {
          transform: "translateY(-5px)",
          boxShadow: "0 8px 16px rgba(0, 0, 0, 0.15)",
        },
      }}
    >
      {/* Icon */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: 50,
          height: 50,
          borderRadius: "50%",
          backgroundColor: "transparent",
          color: "#e2001a", // Consistent with CCSummaryBox
          mb: 1,
          animation: "subtle-oscillate 2s ease-in-out infinite", // Retain subtle animation
        }}
      >
        <Icon style={{ width: "1.3rem", height: "1.3rem" }} />
      </Box>

      {/* Title */}
      <Typography
        variant="subtitle2"
        sx={{
          fontWeight: "bold",
          textAlign: "center",
          fontSize: { xs: "0.7rem", sm: "1rem" }, // Smaller font size
          fontFamily: "Montserrat",
          color: "#333333", // Dark text for contrast
          lineHeight: 1.2,
        }}
      >
        {title}
      </Typography>

      {/* Count */}
      <Typography
        variant="h6"
        sx={{
          fontWeight: "bold",
          fontFamily: "Montserrat",
          textAlign: "center",
          color: "#e2001a", // Consistent with CCSummaryBox
          fontSize: { xs: "1rem", sm: "1.2rem" }, // Smaller font size
          mt: 0.5,
        }}
      >
        {typeof count === "number" ? (
          <CountUp start={0} end={count} duration={1} decimals={count % 1 !== 0 ? 2 : 0} />
        ) : (
          count
        )}
      </Typography>
    </Paper>
  );
};

export default SummaryBox;