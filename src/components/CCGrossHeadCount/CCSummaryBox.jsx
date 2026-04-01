// src/components/CCGrossHeadCount/CCSummaryBox.jsx
import { Paper, Typography, Box } from "@mui/material";
import CountUp from "react-countup";

function CCSummaryBox({ title, count, icon }) {
  return (
    <Paper
      elevation={3}
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        p: 2,
        height: { xs: 100, sm: 110 },
        width: { xs: 200, sm: 250 },
        borderRadius: 2,
        background: "transparent",
        boxShadow: "none",
        border: "2px solid rgba(226, 0, 26, 0.8)",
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
          color: "#e2001a", // Air India Express red color
          mb: 1,
        }}
      >
        {icon}
      </Box>

      {/* Title */}
      <Typography
        variant="subtitle"
        fontWeight="bold"
        sx={{
          textAlign: "center",
          fontSize: { xs: "0.8rem", sm: "1.2rem" },
          fontFamily: "Montserrat",
          color: "#333333", // Dark text for better contrast
          lineHeight: 1.2,
        }}
      >
        {title}
      </Typography>

      {/* Count */}
      <Typography
        variant="h5"
        fontWeight="bold"
        fontFamily="Montserrat"
        sx={{
          textAlign: "center",
          color: "#e2001a", // Air India Express red color for count
          fontSize: { xs: "1.2rem", sm: "1.4rem" },
          mt: 0.5,
        }}
      >
        {typeof count === "number" ? (
          <CountUp start={0} end={count} duration={1} />
        ) : (
          count
        )}
      </Typography>
    </Paper>
  );
}

export default CCSummaryBox;