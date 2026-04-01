import { Box, Typography, Fade } from "@mui/material";

// Create a reusable AnimatedNoData component
const AnimatedNoData = ({ message = "No data available" }) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100%",
        width: "100%",
        p: 3,
      }}
    >
      <Fade in={true} timeout={1000}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            animation: "pulse 2s infinite",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#37474f",
              fontWeight: 600,
              mb: 2,
              textAlign: "center",
            }}
          >
            {message}
          </Typography>
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              backgroundColor: "#f5f5f5",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              border: "2px dashed #bdbdbd",
              boxSizing: "border-box",
              textAlign: "center",
            }}
          >
            <Typography
              variant="h4"
              sx={{
                color: "#9e9e9e",
                fontWeight: "bold",
                width: "100%",
                textAlign: "center",
                lineHeight: "60px",
              }}
            >
              0
            </Typography>
          </Box>
        </Box>
      </Fade>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); opacity: 0.7; }
        }
      `}</style>
    </Box>
  );
};

export default AnimatedNoData;