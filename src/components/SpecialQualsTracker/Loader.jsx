import { Backdrop, Box, Typography } from "@mui/material";

const colors = {
  primary: "#3f51b5",
  secondary: "#f50057",
  accent: "#ff9800",
  white: "#ffffff",
};

const Loader = () => {
  return (
    <Backdrop
      sx={{
        color: "#fff",
        zIndex: (theme) => theme.zIndex.drawer + 1,
        flexDirection: "column",
      }}
      open={true}
    >
      <Box sx={{ position: "relative", width: 100, height: 100 }}>
        {[colors.primary, colors.secondary, colors.accent].map((color, index) => (
          <Box
            key={index}
            sx={{
              position: "absolute",
              top: index * 10,
              left: index * 10,
              width: `calc(100% - ${index * 20}px)`,
              height: `calc(100% - ${index * 20}px)`,
              borderRadius: "50%",
              border: "4px solid transparent",
              borderTopColor: color,
              animation: `spin ${1.5 - index * 0.4}s linear infinite ${index % 2 ? "reverse" : ""}`,
            }}
          />
        ))}
      </Box>
      <Typography
        variant="h6"
        sx={{ mt: 3, fontWeight: "bold", color: "white", fontFamily: "Montserrat, sans-serif" }}
      >
        Loading Special Qualifications Dashboard...
      </Typography>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </Backdrop>
  );
};

export default Loader;