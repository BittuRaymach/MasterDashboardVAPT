import { Box, Typography } from "@mui/material";

const LoaderComponent = ({ progress, showNoData, onRefresh, message }) => {
  // Creative Loading Component
  const CreativeLoader = () => {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "fixed",
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        {/* Animated Background Waves */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            opacity: 0.1,
            background: `
              radial-gradient(circle at 20% 80%, #ffffff 0%, transparent 50%),
              radial-gradient(circle at 80% 20%, #ffffff 0%, transparent 50%),
              radial-gradient(circle at 40% 40%, #ffffff 0%, transparent 50%)
            `,
            "@keyframes waveMove": {
              "0%": { transform: "translateX(-100px) translateY(-100px)" },
              "50%": { transform: "translateX(100px) translateY(100px)" },
              "100%": { transform: "translateX(-100px) translateY(-100px)" },
            },
            animation: "waveMove 8s ease-in-out infinite",
          }}
        />

        {/* Main Loading Container */}
        <Box
          sx={{
            background: "rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(20px)",
            borderRadius: "30px",
            padding: "60px 40px",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            boxShadow: "0 25px 45px rgba(0, 0, 0, 0.1)",
            textAlign: "center",
            position: "relative",
            minWidth: "400px",
            maxWidth: "500px",
          }}
        >
          {/* Central Pulsing Circle */}
          <Box
            sx={{
              position: "relative",
              width: "120px",
              height: "120px",
              margin: "0 auto 30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Main Circle */}
            <Box
              sx={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                background:
                  "linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4)",
                backgroundSize: "300% 300%",
                "@keyframes gradientShift": {
                  "0%": { backgroundPosition: "0% 50%" },
                  "50%": { backgroundPosition: "100% 50%" },
                  "100%": { backgroundPosition: "0% 50%" },
                },
                "@keyframes pulse": {
                  "0%": {
                    transform: "scale(1)",
                    boxShadow: "0 0 0 0 rgba(255, 255, 255, 0.4)",
                  },
                  "50%": {
                    transform: "scale(1.1)",
                    boxShadow: "0 0 0 20px rgba(255, 255, 255, 0)",
                  },
                  "100%": {
                    transform: "scale(1)",
                    boxShadow: "0 0 0 0 rgba(255, 255, 255, 0)",
                  },
                },
                animation:
                  "gradientShift 3s ease infinite, pulse 2s ease-in-out infinite",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "24px",
                fontWeight: "bold",
              }}
            >
              🚨
            </Box>

            {/* Orbiting Dots */}
            {[0, 1, 2, 3].map((index) => (
              <Box
                key={index}
                sx={{
                  position: "absolute",
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  background: "rgba(255, 255, 255, 0.8)",
                  "@keyframes orbit": {
                    "0%": {
                      transform: "rotate(0deg) translateX(60px) rotate(0deg)",
                    },
                    "100%": {
                      transform:
                        "rotate(360deg) translateX(60px) rotate(-360deg)",
                    },
                  },
                  animation: `orbit ${2 + index * 0.5}s linear infinite`,
                  animationDelay: `${index * 0.5}s`,
                }}
              />
            ))}
          </Box>

          {/* Progress Ring */}
          <Box
            sx={{
              position: "relative",
              width: "200px",
              height: "200px",
              margin: "0 auto 30px",
            }}
          >
            <svg
              width="200"
              height="200"
              style={{ transform: "rotate(-90deg)" }}
            >
              {/* Background Circle */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="8"
              />
              {/* Progress Circle */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="url(#progressGradient)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 80}`}
                strokeDashoffset={`${2 * Math.PI * 80 * (1 - progress / 100)}`}
                style={{
                  transition: "stroke-dashoffset 0.3s ease",
                }}
              />
              <defs>
                <linearGradient
                  id="progressGradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#ff6b6b" />
                  <stop offset="25%" stopColor="#4ecdc4" />
                  <stop offset="50%" stopColor="#45b7d1" />
                  <stop offset="75%" stopColor="#96ceb4" />
                  <stop offset="100%" stopColor="#feca57" />
                </linearGradient>
              </defs>
            </svg>

            {/* Animated Progress Percentage */}
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                color: "white",
                fontSize: "32px",
                fontWeight: "bold",
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.3)",
                "@keyframes countUp": {
                  "0%": {
                    transform: "translate(-50%, -50%) scale(0.8)",
                    opacity: 0.7,
                  },
                  "50%": {
                    transform: "translate(-50%, -50%) scale(1.1)",
                    opacity: 1,
                  },
                  "100%": {
                    transform: "translate(-50%, -50%) scale(1)",
                    opacity: 1,
                  },
                },
                animation: progress > 0 ? "countUp 0.3s ease-out" : "none",
              }}
            >
              {Math.round(progress)}%
            </Box>
          </Box>

          {/* Loading Text with Animation */}
          <Typography
            variant="h5"
            sx={{
              color: "white",
              fontWeight: "600",
              marginBottom: "10px",
              "@keyframes textGlow": {
                "0%": { textShadow: "0 0 5px rgba(255, 255, 255, 0.5)" },
                "50%": { textShadow: "0 0 20px rgba(255, 255, 255, 0.8)" },
                "100%": { textShadow: "0 0 5px rgba(255, 255, 255, 0.5)" },
              },
              animation: "textGlow 2s ease-in-out infinite",
            }}
          >
            {message}
          </Typography>

          {/* Animated Dots */}
          <Box sx={{ display: "flex", justifyContent: "center", gap: "8px" }}>
            {[0, 1, 2].map((index) => (
              <Box
                key={index}
                sx={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "rgba(255, 255, 255, 0.7)",
                  "@keyframes bounce": {
                    "0%, 80%, 100%": { transform: "scale(0.8)", opacity: 0.5 },
                    "40%": { transform: "scale(1.2)", opacity: 1 },
                  },
                  animation: "bounce 1.4s ease-in-out infinite",
                  animationDelay: `${index * 0.2}s`,
                }}
              />
            ))}
          </Box>

          {/* Floating Particles */}
          {[...Array(6)].map((_, index) => (
            <Box
              key={index}
              sx={{
                position: "absolute",
                width: "4px",
                height: "4px",
                borderRadius: "50%",
                backgroundColor: "rgba(255, 255, 255, 0.6)",
                top: `${20 + Math.random() * 60}%`,
                left: `${10 + Math.random() * 80}%`,
                "@keyframes float": {
                  "0%": {
                    transform: "translateY(0px) rotate(0deg)",
                    opacity: 0,
                  },
                  "50%": {
                    transform: "translateY(-20px) rotate(180deg)",
                    opacity: 1,
                  },
                  "100%": {
                    transform: "translateY(-40px) rotate(360deg)",
                    opacity: 0,
                  },
                },
                animation: `float ${
                  3 + Math.random() * 2
                }s ease-in-out infinite`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            />
          ))}
        </Box>
      </Box>
    );
  };

  // No Data Available Component
  const NoDataAnimation = () => {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "fixed",
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #ff7b7b 0%, #667eea 100%)",
        }}
      >
        {/* Animated Background */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            opacity: 0.1,
            background: `
              radial-gradient(circle at 30% 70%, #ffffff 0%, transparent 50%),
              radial-gradient(circle at 70% 30%, #ffffff 0%, transparent 50%)
            `,
            "@keyframes slowFloat": {
              "0%": { transform: "translateX(-50px) translateY(-50px)" },
              "50%": { transform: "translateX(50px) translateY(50px)" },
              "100%": { transform: "translateX(-50px) translateY(-50px)" },
            },
            animation: "slowFloat 10s ease-in-out infinite",
          }}
        />

        {/* Main No Data Container */}
        <Box
          sx={{
            background: "rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(20px)",
            borderRadius: "30px",
            padding: "60px 40px",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            boxShadow: "0 25px 45px rgba(0, 0, 0, 0.1)",
            textAlign: "center",
            position: "relative",
            minWidth: "400px",
            maxWidth: "500px",
            "@keyframes slideIn": {
              "0%": { transform: "translateY(50px)", opacity: 0 },
              "100%": { transform: "translateY(0)", opacity: 1 },
            },
            animation: "slideIn 0.8s ease-out",
          }}
        >
          {/* Empty State Icon */}
          <Box
            sx={{
              fontSize: "80px",
              marginBottom: "20px",
              "@keyframes iconFloat": {
                "0%": { transform: "translateY(0px)" },
                "50%": { transform: "translateY(-10px)" },
                "100%": { transform: "translateY(0px)" },
              },
              animation: "iconFloat 3s ease-in-out infinite",
            }}
          >
            📭
          </Box>

          {/* No Data Text */}
          <Typography
            variant="h4"
            sx={{
              color: "white",
              fontWeight: "700",
              marginBottom: "15px",
              "@keyframes textPulse": {
                "0%": { opacity: 0.8 },
                "50%": { opacity: 1 },
                "100%": { opacity: 0.8 },
              },
              animation: "textPulse 2s ease-in-out infinite",
            }}
          >
            No Data Available
          </Typography>

          <Typography
            variant="h6"
            sx={{
              color: "rgba(255, 255, 255, 0.8)",
              fontWeight: "400",
              marginBottom: "30px",
            }}
          >
            {message}
          </Typography>

          {/* Animated Refresh Button */}
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              background: "rgba(255, 255, 255, 0.2)",
              padding: "12px 24px",
              borderRadius: "25px",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              cursor: "pointer",
              transition: "all 0.3s ease",
              "&:hover": {
                background: "rgba(255, 255, 255, 0.3)",
                transform: "translateY(-2px)",
              },
              "@keyframes buttonGlow": {
                "0%": { boxShadow: "0 0 5px rgba(255, 255, 255, 0.3)" },
                "50%": { boxShadow: "0 0 20px rgba(255, 255, 255, 0.5)" },
                "100%": { boxShadow: "0 0 5px rgba(255, 255, 255, 0.3)" },
              },
              animation: "buttonGlow 3s ease-in-out infinite",
            }}
            onClick={onRefresh}
          >
            <Box
              sx={{
                fontSize: "20px",
                "@keyframes spin": {
                  "0%": { transform: "rotate(0deg)" },
                  "100%": { transform: "rotate(360deg)" },
                },
                animation: "spin 4s linear infinite",
              }}
            >
              🔄
            </Box>
            <Typography
              variant="body1"
              sx={{
                color: "white",
                fontWeight: "600",
              }}
            >
              Refresh Data
            </Typography>
          </Box>

          {/* Floating Elements */}
          {[...Array(4)].map((_, index) => (
            <Box
              key={index}
              sx={{
                position: "absolute",
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                backgroundColor: "rgba(255, 255, 255, 0.4)",
                top: `${30 + Math.random() * 40}%`,
                left: `${20 + Math.random() * 60}%`,
                "@keyframes gentleFloat": {
                  "0%": { transform: "translateY(0px)", opacity: 0.4 },
                  "50%": { transform: "translateY(-15px)", opacity: 0.8 },
                  "100%": { transform: "translateY(0px)", opacity: 0.4 },
                },
                animation: `gentleFloat ${
                  4 + Math.random() * 2
                }s ease-in-out infinite`,
                animationDelay: `${Math.random() * 3}s`,
              }}
            />
          ))}
        </Box>
      </Box>
    );
  };

  // Return the appropriate component based on state
  if (showNoData) {
    return <NoDataAnimation />;
  }

  return <CreativeLoader />;
};

export default LoaderComponent;
