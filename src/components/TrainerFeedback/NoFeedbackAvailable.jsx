// src/components/NoFeedbackAvailable.jsx
import { Box, Typography, Button } from '@mui/material';

const NoFeedbackAvailable = ({ error, onClearFilters }) => {
  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        overflow: "hidden",
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <Box
        sx={{
          background: "rgba(255, 255, 255, 0.2)",
          backdropFilter: "blur(12px)",
          borderRadius: "20px",
          padding: "50px",
          border: "1px solid rgba(255, 255, 255, 0.4)",
          boxShadow: "0 15px 30px rgba(0, 0, 0, 0.2)",
          textAlign: "center",
          minWidth: "350px",
          maxWidth: "450px",
          "@keyframes slideIn": {
            "0%": { transform: "translateY(20px)", opacity: 0 },
            "100%": { transform: "translateY(0)", opacity: 1 },
          },
          animation: "slideIn 0.8s ease-out",
        }}
      >
        <Box
          sx={{
            fontSize: "60px",
            marginBottom: "24px",
            color: "#ffffff",
          }}
        >
          📭
        </Box>
        <Typography
          variant="h5"
          sx={{
            color: "#ffffff",
            fontWeight: "600",
            marginBottom: "12px",
            "@keyframes textPulse": {
              "0%": { opacity: 0.8 },
              "50%": { opacity: 1 },
              "100%": { opacity: 0.8 },
            },
            animation: "textPulse 2s ease-in-out infinite",
          }}
        >
          No Feedback Available
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: "rgba(255, 255, 255, 0.8)",
            marginBottom: "20px",
          }}
        >
          {error ? "Failed to load feedback data." : "No feedback records match the applied filters."}
        </Typography>
        <Button
          variant="contained"
          onClick={onClearFilters}
          sx={{
            background: "linear-gradient(135deg, #43cea2 0%, #185a9d 100%)",
            color: "white",
            borderRadius: "25px",
            padding: "10px 20px",
            "&:hover": {
              transform: "scale(1.05)",
              boxShadow: "0 8px 25px rgba(67, 206, 162, 0.4)",
            },
          }}
        >
          Clear Filters
        </Button>
      </Box>
    </Box>
  );
};

export default NoFeedbackAvailable;