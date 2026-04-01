import { Box, Typography } from "@mui/material";
import BottomBasesTable from "./BottomBasesTable";
import BottomCrewsTable from "./BottomCrewsTable";

const BaseCrewDeepDive = () => {
  return (
    <Box>
      {/* Section header */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 2.5, mt: 1 }}>
        <Box
          sx={{
            width: 5,
            height: 24,
            bgcolor: "#ff9800",
            borderRadius: 1.5,
            mr: 1.5,
          }}
        />
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: "1.18rem",
            color: "#ffffff",
            fontFamily: "Montserrat",
          }}
        >
          Base / Crew Deep Dive
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 3,
        }}
      >
        <BottomBasesTable />
        <BottomCrewsTable />
      </Box>
    </Box>
  );
};

export default BaseCrewDeepDive;
