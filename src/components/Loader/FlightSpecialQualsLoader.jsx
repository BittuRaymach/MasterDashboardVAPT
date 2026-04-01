import { Box, CircularProgress, Typography } from "@mui/material";
import AIXPlANE from "../../assets/aix.png";

const FlightSpecialQualsLoader = () => {
  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #0A2463 0%, #1E3A8A 50%, #0A2463 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Layer 1: Clouds in the Background */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 1,
          opacity: 0.4,
        }}
      >
        {[...Array(5)].map((_, i) => (
          <Box
            key={`cloud-${i}`}
            sx={{
              position: "absolute",
              width: `${200 + i * 40}px`,
              height: `${100 + i * 20}px`,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.2)",
              filter: "blur(20px)",
              top: `${5 + (i % 3) * 30}%`,
              left: `${(i * 25) % 100}%`,
              "@keyframes float": {
                "0%": { transform: "translateX(0) translateY(0)" },
                "50%": { transform: "translateX(30px) translateY(-15px)" },
                "100%": { transform: "translateX(0) translateY(0)" },
              },
              animation: `float ${20 + i * 5}s ease-in-out infinite`,
              animationDelay: `${i * 2}s`,
            }}
          />
        ))}
      </Box>

      {/* Layer 2: Flying Planes */}
      {/* <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 2,
        }}
      > */}
        {/* Left to Right Flight */}

        {/* <Box
          sx={{
            position: "absolute",
            top: "5%",
            left: "-200px",
            width: "250px",
            height: "140px",
            "@keyframes flyLeftToRight": {
              "0%": {
                left: "-200px",
                opacity: 0,
                transform: "translateY(0) scale(0.8)",
              },
              "10%": {
                opacity: 0.8,
                transform: "translateY(-5px) scale(1)",
              },
              "50%": {
                transform: "translateY(-15px) scale(1.1)",
              },
              "90%": {
                opacity: 0.8,
                transform: "translateY(-5px) scale(1)",
              },
              "100%": {
                left: "100%",
                opacity: 0,
                transform: "translateY(0) scale(0.8)",
              },
            },
            animation: "flyLeftToRight 12s linear infinite", // Faster animation
          }}
        >
          <img
            src={AIXPlANE}
            alt="Air India Express Flight"
            style={{
              width: "100%",
              height: "100%",
              filter:
                "brightness(1.5) drop-shadow(0 0 10px rgba(255, 255, 255, 0.5))",
            }}
          />
        </Box> */}

        {/* Right to Left Flight */}
        {/* <Box
          sx={{
            position: "absolute",
            top: "60%",
            right: "-200px",
            width: "250px",
            height: "140px",
            transform: "scaleX(-1)",
            "@keyframes flyRightToLeft": {
              "0%": {
                right: "-200px",
                opacity: 0,
                transform: "translateY(0) scaleX(-1) scale(0.8)",
              },
              "10%": {
                opacity: 0.8,
                transform: "translateY(-5px) scaleX(-1) scale(1)",
              },
              "50%": {
                transform: "translateY(-15px) scaleX(-1) scale(1.1)",
              },
              "90%": {
                opacity: 0.8,
                transform: "translateY(-5px) scaleX(-1) scale(1)",
              },
              "100%": {
                right: "100%",
                opacity: 0,
                transform: "translateY(0) scaleX(-1) scale(0.8)",
              },
            },
            animation: "flyRightToLeft 10s linear infinite", // Even faster animation
            animationDelay: "2s",
          }}
        >
          <img
            src={AIXPlANE}
            alt="Air India Express Flight"
            style={{
              width: "100%",
              height: "100%",
              filter:
                "brightness(1.5) drop-shadow(0 0 10px rgba(255, 255, 255, 0.5))",
            }}
          />
        </Box> */}
      {/* </Box> */}

      {/* Layer 3: Enhanced Fog Effects */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 3,
        }}
      >
        {/* Top Fog Layer */}
        <Box
          sx={{
            position: "absolute",
            width: "200%",
            height: "100%",
            background:
              "radial-gradient(ellipse at center, rgba(224, 231, 255, 0.5) 0%, transparent 70%)",
            "@keyframes drift": {
              "0%": { transform: "translateX(-50%) translateY(0) scale(1)" },
              "50%": {
                transform: "translateX(-30%) translateY(-20px) scale(1.1)",
              },
              "100%": { transform: "translateX(-50%) translateY(0) scale(1)" },
            },
            animation: "drift 35s ease-in-out infinite",
          }}
        />
        {/* Middle Fog Layer */}
        <Box
          sx={{
            position: "absolute",
            width: "150%",
            height: "80%",
            top: "10%",
            background:
              "linear-gradient(to top, rgba(224, 231, 255, 0.3), transparent)",
            filter: "blur(50px)",
            "@keyframes drift2": {
              "0%": { transform: "translateX(0%) scale(1)" },
              "50%": { transform: "translateX(10%) scale(1.05)" },
              "100%": { transform: "translateX(0%) scale(1)" },
            },
            animation: "drift2 45s ease-in-out infinite",
          }}
        />
        {/* Bottom Dense Fog Layer */}
        <Box
          sx={{
            position: "absolute",
            width: "100%",
            height: "40%",
            bottom: 0,
            background:
              "linear-gradient(to top, rgba(224, 231, 255, 0.7), transparent)",
            filter: "blur(60px)",
          }}
        />
      </Box>

      {/* Layer 4: Main Loader Container */}
      <Box
        sx={{
          background: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(12px)",
          borderRadius: "20px",
          padding: "40px",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          boxShadow: "0 25px 50px rgba(0, 0, 0, 0.3)",
          textAlign: "center",
          minWidth: "320px",
          maxWidth: "420px",
          position: "relative",
          overflow: "hidden",
          zIndex: 10,
          "@keyframes subtle-pulse": {
            "0%, 100%": { transform: "scale(1)" },
            "50%": { transform: "scale(1.005)" },
          },
          animation: "subtle-pulse 5s ease-in-out infinite",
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
            opacity: 0.08,
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: "-50%",
              left: "-50%",
              width: "200%",
              height: "200%",
              background:
                "conic-gradient(from 0deg, transparent, rgba(30, 58, 138, 0.8), transparent)",
              "@keyframes radarSweep": {
                "0%": { transform: "rotate(0deg)" },
                "100%": { transform: "rotate(360deg)" },
              },
              animation: "radarSweep 6s linear infinite",
            }}
          />
        </Box>

        {/* Central Static Airplane Icon */}
        <Box
          sx={{
            position: "relative",
            width: "200px", // Increased container width
            height: "200px", // Increased container height
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Box
            sx={{
              position: "relative",
              width: "100%",
              height: "100%",
              "@keyframes hover": {
                "0%": { transform: "translateY(0)" },
                "50%": { transform: "translateY(-8px)" },
                "100%": { transform: "translateY(0)" },
              },
              animation: "hover 4s ease-in-out infinite",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={AIXPlANE}
              alt="Air India Express Flight"
              style={{
                width: "220px", // Increased image width
                height: "auto", // Maintain aspect ratio
                display: "block",
                margin: "0 auto", // Center the image
              }}
            />
          </Box>
        </Box>

        {/* Progress Circle with Fixed Text */}
        <Box
          sx={{
            position: "relative",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            margin: "0 auto 20px",
            width: "150px",
            height: "150px",
          }}
        >
          <CircularProgress
            size={150}
            thickness={3}
            sx={{
              color: "#0A2463",
              position: "absolute",
              top: 0,
              left: 0,
              animation: "rotate 2s linear infinite",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography
              variant="h6"
              component="div"
              sx={{ color: "#0A2463", fontWeight: "bold" }}
            >
              LVTO/CAT 3
            </Typography>
          </Box>
        </Box>

        {/* Animated Flight Path */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mt: 2,
          }}
        >
          <Box sx={{ position: "relative", width: "200px", height: "40px" }}>
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: 0,
                width: "100%",
                height: "2px",
                background:
                  "linear-gradient(90deg, transparent, #3E92CC, transparent)",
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
                background: "#0A2463",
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

        {/* CAT 3 Flight Information */}
        <Box
          sx={{ mt: 3, pt: 2, borderTop: "1px solid rgba(10, 36, 99, 0.2)" }}
        >
          <Typography
            variant="body2"
            sx={{ color: "#0A2463", fontWeight: 500 }}
          >
            LVTO/CAT 3 Flights and Standby Crew Availability
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "#3ea9f5ff", display: "block", mt: 1 }}
          >
            Loading CAT 3 Flights...
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default FlightSpecialQualsLoader;
