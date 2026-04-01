// src/components/FeedbackLoader.jsx
import { Box, Typography } from '@mui/material';

const FeedbackLoader = () => {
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
        background: "linear-gradient(135deg, #667eea 0%, #43cea2 100%)",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          opacity: 0.3,
          background: `
            radial-gradient(circle at 20% 80%, #ffffff 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, #ffffff 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, #f59e0b 0%, transparent 50%)
          `,
          "@keyframes wavePulse": {
            "0%": { transform: "translateX(-30px) translateY(-30px)", opacity: 0.3 },
            "50%": { transform: "translateX(30px) translateY(30px)", opacity: 0.5 },
            "100%": { transform: "translateX(-30px) translateY(-30px)", opacity: 0.3 },
          },
          animation: "wavePulse 5s ease-in-out infinite",
        }}
      />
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
            "@keyframes spinAndGlow": {
              "0%": { transform: "rotate(0deg) scale(1)", textShadow: "0 0 5px rgba(255, 255, 255, 0.5)" },
              "50%": { transform: "rotate(180deg) scale(1.1)", textShadow: "0 0 15px rgba(255, 255, 255, 0.8)" },
              "100%": { transform: "rotate(360deg) scale(1)", textShadow: "0 0 5px rgba(255, 255, 255, 0.5)" },
            },
            animation: "spinAndGlow 3s ease-in-out infinite",
          }}
        >
          ✈️
        </Box>
        <Box
          sx={{
            position: "relative",
            width: "120px",
            height: "120px",
            margin: "0 auto 24px",
          }}
        >
          <svg width="120" height="120" style={{ transform: "rotate(-90deg)" }}>
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="8"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="314"
              strokeDashoffset="0"
              style={{
                "@keyframes dash": {
                  "0%": { strokeDashoffset: 314 },
                  "50%": { strokeDashoffset: 157 },
                  "100%": { strokeDashoffset: 314 },
                },
                animation: "dash 2s ease-in-out infinite",
              }}
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#667eea" />
                <stop offset="50%" stopColor="#43cea2" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
          </svg>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              color: "#ffffff",
              fontSize: "24px",
              fontWeight: "bold",
              "@keyframes textPulse": {
                "0%": { transform: "translate(-50%, -50%) scale(0.95)" },
                "50%": { transform: "translate(-50%, -50%) scale(1.05)" },
                "100%": { transform: "translate(-50%, -50%) scale(0.95)" },
              },
              animation: "textPulse 1.5s ease-in-out infinite",
            }}
          >
            Loading
          </Box>
        </Box>
        <Typography
          variant="h5"
          sx={{
            color: "#ffffff",
            fontWeight: "600",
            marginBottom: "12px",
            "@keyframes textGlow": {
              "0%": { textShadow: "0 0 5px rgba(255, 255, 255, 0.5)" },
              "50%": { textShadow: "0 0 15px rgba(255, 255, 255, 0.8)" },
              "100%": { textShadow: "0 0 5px rgba(255, 255, 255, 0.5)" },
            },
            animation: "textGlow 2s ease-in-out infinite",
          }}
        >
          Fetching Feedback Data
        </Typography>
        <Box sx={{ display: "flex", justifyContent: "center", gap: "10px" }}>
          {[0, 1, 2].map((index) => (
            <Box
              key={index}
              sx={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "linear-gradient(45deg, #667eea, #43cea2)",
                "@keyframes bounce": {
                  "0%, 80%, 100%": { transform: "scale(0.8)", opacity: 0.6 },
                  "40%": { transform: "scale(1.3)", opacity: 1 },
                },
                animation: `bounce 1.4s ease-in-out infinite`,
                animationDelay: `${index * 0.3}s`,
              }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default FeedbackLoader;