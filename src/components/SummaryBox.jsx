import { Paper, Typography } from "@mui/material";
import CountUp from "react-countup";

function SummaryBox({ title, count }) {
  return (
    <Paper
      elevation={4}
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-around",
        alignItems: "center",
        boxShadow:
          "rgba(0, 0, 0, 0.4) 0px 0px 4px, rgba(0, 0, 0, 0.3) 0px 0px 13px -3px, rgba(0, 0, 0, 0.2) 0px 0px 0px inset",
        textAlign: "center",
        color: "#ff6322",
        px: { xs: 2, sm: 4 },
        py: 0.1,
        height: { xs: 100, sm: 95 },
        width: { xs: 120, sm: 160 },
      }}
    >
      <Typography
        variant="subtitle"
        fontWeight="bold"
        sx={{
          marginBottom: 1,
          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.1)",
          fontSize: { xs: "1rem", sm: "1.20rem" },
          fontFamily: "Montserrat",
        }}
      >
        {title}
      </Typography>
      <Typography
        variant="h5"
        fontWeight="bold"
        fontFamily= "Montserrat"
        sx={{
          marginTop: 1,
          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
          color: "#002633",
          fontSize: { xs: "1.5rem", sm: "1.3rem" },
        }}
      >
        {/* Conditional rendering for CountUp */}
        {typeof count === "number" ? (
          <CountUp start={0} end={count} duration={1} />
        ) : (
          count
        )}
      </Typography>
    </Paper>
  );
}

export default SummaryBox;
