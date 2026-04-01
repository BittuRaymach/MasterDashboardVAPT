import { Box, CircularProgress, Typography } from "@mui/material";

const StandbyLoader = () => {
  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #C8102E 0%, #FF6900 50%, #C8102E 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Animated Clouds Background */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          opacity: 0.15,
        }}
      >
        {[...Array(6)].map((_, i) => (
          <Box
            key={i}
            sx={{
              position: "absolute",
              width: `${70 + i * 15}px`,
              height: `${35 + i * 8}px`,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.8)",
              top: `${10 + (i % 3) * 25}%`,
              left: `${(i * 20) % 100}%`,
              "@keyframes float": {
                "0%": { transform: "translateX(0) translateY(0)" },
                "50%": { transform: "translateX(25px) translateY(-10px)" },
                "100%": { transform: "translateX(0) translateY(0)" },
              },
              animation: `float ${7 + i * 1.5}s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`,
            }}
          />
        ))}
      </Box>

      {/* Main Loader Container */}
      <Box
        sx={{
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
          borderRadius: "20px",
          padding: "40px",
          border: "1px solid rgba(255, 255, 255, 0.5)",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
          textAlign: "center",
          minWidth: "320px",
          maxWidth: "420px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Radar Sweep Effect */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            borderRadius: "20px",
            overflow: "hidden",
            opacity: 0.1,
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: "-50%",
              left: "-50%",
              width: "200%",
              height: "200%",
              background: "conic-gradient(from 0deg, transparent, rgba(255, 105, 0, 0.8), transparent)",
              "@keyframes radarSweep": {
                "0%": { transform: "rotate(0deg)" },
                "100%": { transform: "rotate(360deg)" },
              },
              animation: "radarSweep 6s linear infinite",
            }}
          />
        </Box>

        {/* Air India Express Logo Area */}
        <Box
          sx={{
            position: "relative",
            width: "120px",
            height: "120px",
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Airplane SVG */}
          <Box
            sx={{
              position: "relative",
              width: "100%",
              height: "100%",
              "@keyframes fly": {
                "0%": { transform: "translateY(0) rotate(0deg)" },
                "25%": { transform: "translateY(-10px) rotate(5deg)" },
                "50%": { transform: "translateY(0) rotate(0deg)" },
                "75%": { transform: "translateY(10px) rotate(-5deg)" },
                "100%": { transform: "translateY(0) rotate(0deg)" },
              },
              animation: "fly 4s ease-in-out infinite",
            }}
          >
            <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
              <path
                d="M50,15 L65,40 L85,35 L50,85 L15,35 L35,40 Z"
                fill="url(#planeGradient)"
                stroke="#C8102E"
                strokeWidth="2"
              />
              <path d="M50,15 L50,85" stroke="#C8102E" strokeWidth="3" />
              <path d="M30,45 L70,45" stroke="#C8102E" strokeWidth="2" />
              <defs>
                <linearGradient id="planeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF6900" />
                  <stop offset="100%" stopColor="#C8102E" />
                </linearGradient>
              </defs>
            </svg>
          </Box>
          
          {/* Radar Pulse */}
          {/* <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              border: "2px solid #FF6900",
              transform: "translate(-50%, -50%)",
              "@keyframes pulse": {
                "0%": { transform: "translate(-50%, -50%) scale(0.8)", opacity: 0.8 },
                "100%": { transform: "translate(-50%, -50%) scale(1.5)", opacity: 0 },
              },
              animation: "pulse 2s ease-out infinite",
            }}
          /> */}
        </Box>

        {/* Progress Circle */}
        <Box
          sx={{
            position: "relative",
            width: "120px",
            height: "120px",
            margin: "0 auto 20px",
          }}
        >
          <CircularProgress
            size={120}
            thickness={3}
            sx={{
              color: "#C8102E",
              position: "absolute",
              top: 0,
              left: 0,
              "@keyframes rotate": {
                "0%": { transform: "rotate(0deg)" },
                "100%": { transform: "rotate(360deg)" },
              },
              animation: "rotate 3s linear infinite",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              color: "#C8102E",
              fontSize: "16px",
              fontWeight: "bold",
            }}
          >
            <Typography variant="h6" component="div" sx={{ color: "#C8102E" }}>
              STANDBY
            </Typography>
          </Box>
        </Box>

        {/* Loading Text */}
        <Typography
          variant="h6"
          sx={{
            color: "#C8102E",
            fontWeight: "600",
            marginBottom: "15px",
            "@keyframes textGlow": {
              "0%, 100%": { textShadow: "0 0 5px rgba(255, 105, 0, 0.5)" },
              "50%": { textShadow: "0 0 20px rgba(255, 105, 0, 1)" },
            },
            animation: "textGlow 2s ease-in-out infinite",
          }}
        >
           Checking for Vacant Complements...
        </Typography>

        {/* Animated Flight Path */}
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", mt: 2 }}>
          <Box sx={{ position: "relative", width: "200px", height: "40px" }}>
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: 0,
                width: "100%",
                height: "2px",
                background: "linear-gradient(90deg, transparent, #FF6900, transparent)",
                transform: "translateY(-50%)",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: 0,
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: "#C8102E",
                transform: "translateY(-50%)",
                "@keyframes moveAlongPath": {
                  "0%": { left: "0%", opacity: 0 },
                  "10%": { opacity: 1 },
                  "90%": { opacity: 1 },
                  "100%": { left: "100%", opacity: 0 },
                },
                animation: "moveAlongPath 3s ease-in-out infinite",
              }}
            />
          </Box>
        </Box>

        {/* Air India Express Branding */}
        <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid rgba(200, 16, 46, 0.2)" }}>
          <Typography variant="body2" sx={{ color: "#C8102E", fontWeight: 500 }}>
            Standby Utilization and Availability Dashboard
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default StandbyLoader;