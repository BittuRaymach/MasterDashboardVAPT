import { Box, Typography } from "@mui/material";

const colors = {
  primary: "#3f51b5",
};

const FilterEffectOverlay = ({ active }) => (
  <Box
    sx={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(255, 255, 255, 0.7)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 10,
      opacity: active ? 1 : 0,
      pointerEvents: "none",
      transition: "opacity 0.3s ease-in-out",
    }}
  >
    <Typography
      variant="h6"
      sx={{
        color: colors.primary,
        fontWeight: "bold",
        opacity: active ? 1 : 0,
        transition: "opacity 0.3s ease-in-out",
        fontFamily: "Montserrat, sans-serif",
      }}
    >
      Applying Filters...
    </Typography>
  </Box>
);

export default FilterEffectOverlay;