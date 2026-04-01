import { Box, keyframes, Typography } from "@mui/material";

// ── Shared shimmer animation ──────────────────────────────────────────────────
const shimmer = keyframes`
  0%   { background-position: -600px 0; }
  100% { background-position:  600px 0; }
`;

const blink = keyframes`
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.3; }
`;

const slideIn = keyframes`
  0%   { transform: translateX(-100%); opacity: 0; }
  100% { transform: translateX(0);     opacity: 1; }
`;

const chartBar = keyframes`
  0%   { transform: scaleY(0.15); opacity: 0.3; }
  100% { transform: scaleY(1);    opacity: 1;   }
`;

const bounce = keyframes`
  0%, 100% { transform: translateY(0px); opacity: 1; }
  50% { transform: translateY(-20px); opacity: 0.4; }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.4); }
`;

const barGrow = keyframes`
  0%, 100% { transform: scaleY(0.3); opacity: 0.5; }
  50% { transform: scaleY(1); opacity: 1; }
`;

const ripple = keyframes`
  0% { transform: scale(0.8); opacity: 1; }
  100% { transform: scale(2.4); opacity: 0; }
`;

// ── Base shimmer block ────────────────────────────────────────────────────────
const Shim = ({ sx = {} }) => (
  <Box
    sx={{
      background:
        "linear-gradient(90deg, #1e293b 25%, #2d3f55 50%, #1e293b 75%)",
      backgroundSize: "600px 100%",
      animation: `${shimmer} 1.6s infinite linear`,
      borderRadius: 1.5,
      ...sx,
    }}
  />
);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 1. KPI CARD LOADER  — four cards side-by-side
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export const KPILoader = () => (
  <Box
    sx={{
      display: "flex",
      gap: 2,
      width: "100%",
      overflowX: "auto",
      minWidth: 800,
    }}
  >
    {[0, 1, 2, 3].map((i) => (
      <Box
        key={i}
        sx={{
          flex: 1,
          minWidth: 180,
          p: 2,
          borderRadius: 3,
          bgcolor: "#0f172a",
          borderLeft: "6px solid #1e293b",
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          animation: `${slideIn} 0.4s ease both`,
          animationDelay: `${i * 0.08}s`,
        }}
      >
        {/* Top row: label + icon circle */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Shim sx={{ width: "55%", height: 13 }} />
          <Shim sx={{ width: 36, height: 36, borderRadius: "50%" }} />
        </Box>

        {/* Big value */}
        <Shim sx={{ width: "70%", height: 32, mt: 0.5 }} />

        {/* Trend row */}
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Shim sx={{ width: 10, height: 10, borderRadius: "50%" }} />
          <Shim sx={{ width: "40%", height: 11 }} />
        </Box>
      </Box>
    ))}
  </Box>
);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 2. CHART LOADER  — animated rising bars + axes
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const barHeights = [55, 75, 45, 90, 60, 80, 50, 70, 65, 85, 40, 72];

export const ChartLoader = () => (
  <Box
    sx={{
      p: 2.5,
      borderRadius: 3,
      bgcolor: "#0f172a",
      width: "100%",
    }}
  >
    {/* Header skeleton */}
    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Shim sx={{ width: 160, height: 16 }} />
        <Shim sx={{ width: 100, height: 11 }} />
      </Box>
      <Box sx={{ display: "flex", gap: 1 }}>
        {[60, 50, 70].map((w, i) => (
          <Shim key={i} sx={{ width: w, height: 28, borderRadius: 2 }} />
        ))}
      </Box>
    </Box>

    {/* Y-axis labels + bar area */}
    <Box sx={{ display: "flex", gap: 1.5 }}>
      {/* Y labels */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          pb: 3,
          gap: 0,
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <Shim key={i} sx={{ width: 28, height: 10 }} />
        ))}
      </Box>

      {/* Chart plot area */}
      <Box sx={{ flex: 1 }}>
        {/* Horizontal grid lines */}
        <Box sx={{ position: "relative", height: 160, mb: 1 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Box
              key={i}
              sx={{
                position: "absolute",
                left: 0,
                right: 0,
                top: `${i * 25}%`,
                height: "1px",
                bgcolor: "#1e293b",
              }}
            />
          ))}

          {/* Bars */}
          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              display: "flex",
              alignItems: "flex-end",
              gap: "6px",
              height: "100%",
              px: 1,
            }}
          >
            {barHeights.map((h, i) => (
              <Box
                key={i}
                sx={{
                  flex: 1,
                  height: `${h}%`,
                  background:
                    "linear-gradient(180deg, #2d3f55 0%, #1e293b 100%)",
                  borderRadius: "4px 4px 0 0",
                  transformOrigin: "bottom",
                  animation: `${chartBar} 0.7s ease both`,
                  animationDelay: `${i * 0.05}s`,
                }}
              />
            ))}
          </Box>
        </Box>

        {/* X-axis labels */}
        <Box sx={{ display: "flex", gap: "6px", px: 1 }}>
          {barHeights.map((_, i) => (
            <Shim key={i} sx={{ flex: 1, height: 9 }} />
          ))}
        </Box>
      </Box>
    </Box>
  </Box>
);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 3. TABLE LOADER  — header + staggered rows
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const colWidths = ["8%", "18%", "14%", "14%", "14%", "14%", "10%", "8%"];

export const TableLoader = () => (
  <Box
    sx={{
      borderRadius: 3,
      bgcolor: "#0f172a",
      overflow: "hidden",
      width: "100%",
    }}
  >
    {/* Toolbar */}
    <Box
      sx={{
        px: 2.5,
        py: 2,
        display: "flex",
        justifyContent: "space-between",
        borderBottom: "1px solid #1e293b",
      }}
    >
      <Shim sx={{ width: 180, height: 32, borderRadius: 2 }} />
      <Box sx={{ display: "flex", gap: 1 }}>
        <Shim sx={{ width: 90, height: 32, borderRadius: 2 }} />
        <Shim sx={{ width: 90, height: 32, borderRadius: 2 }} />
      </Box>
    </Box>

    {/* Header row */}
    <Box
      sx={{
        display: "flex",
        px: 2.5,
        py: 1.5,
        bgcolor: "#0a1628",
        borderBottom: "1px solid #1e293b",
        gap: 1,
      }}
    >
      {colWidths.map((w, i) => (
        <Box key={i} sx={{ width: w }}>
          <Shim sx={{ height: 12, width: "80%" }} />
        </Box>
      ))}
    </Box>

    {/* Data rows */}
    {[0, 1, 2, 3, 4, 5, 6].map((row) => (
      <Box
        key={row}
        sx={{
          display: "flex",
          px: 2.5,
          py: 1.8,
          borderBottom: "1px solid #0f1e30",
          gap: 1,
          animation: `${slideIn} 0.35s ease both`,
          animationDelay: `${row * 0.06}s`,
          "&:last-child": { borderBottom: "none" },
        }}
      >
        {colWidths.map((w, col) => (
          <Box
            key={col}
            sx={{ width: w, display: "flex", alignItems: "center" }}
          >
            {col === 0 ? (
              <Shim sx={{ width: 28, height: 28, borderRadius: "50%" }} />
            ) : col === colWidths.length - 1 ? (
              <Shim sx={{ width: "60%", height: 22, borderRadius: 3 }} />
            ) : (
              <Shim
                sx={{
                  height: 12,
                  width: `${55 + Math.sin(row + col) * 25}%`,
                }}
              />
            )}
          </Box>
        ))}
      </Box>
    ))}

    {/* Pagination */}
    <Box
      sx={{
        px: 2.5,
        py: 1.5,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderTop: "1px solid #1e293b",
      }}
    >
      <Shim sx={{ width: 120, height: 11 }} />
      <Box sx={{ display: "flex", gap: 1 }}>
        {[32, 28, 28, 28, 28, 32].map((w, i) => (
          <Shim key={i} sx={{ width: w, height: 28, borderRadius: 2 }} />
        ))}
      </Box>
    </Box>
  </Box>
);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 4. FILTER BAR LOADER  — chips + dropdowns
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const filterWidths = [110, 130, 100, 120, 95, 140];

// ─── 3. Ripple Pulse Loader ───────────────────────────────────────────────────
export const RippleLoader = () => {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 4,
      }}
    >
      <Box sx={{ position: "relative", width: 64, height: 64 }}>
        {/* Core dot */}
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 16,
            height: 16,
            borderRadius: "50%",
            bgcolor: "#f97316",
            animation: `${pulse} 1.5s ease-in-out infinite`,
            zIndex: 2,
          }}
        />
        {[0, 0.5, 1].map((delay, i) => (
          <Box
            key={i}
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 16,
              height: 16,
              borderRadius: "50%",
              border: "2px solid #f97316",
              animation: `${ripple} 1.5s ease-out infinite`,
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </Box>
    </Box>
  );
};

// ─── 1. Bouncing Dots Loader ─────────────────────────────────────────────────
export const DotsLoader = () => {
  const colors = ["#f97316", "#3b82f6", "#22c55e", "#a855f7"];
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 1,
        p: 4,
      }}
    >
      {colors.map((color, i) => (
        <Box
          key={i}
          sx={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            bgcolor: color,
            animation: `${bounce} 1.2s ease-in-out infinite`,
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </Box>
  );
};

// ─── 2. Equalizer / Bar Loader ───────────────────────────────────────────────
export const BarLoader = () => {
  const heights = [28, 40, 52, 40, 28];
  const colors = ["#f97316", "#fb923c", "#fdba74", "#fb923c", "#f97316"];
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "5px",
        p: 4,
      }}
    >
      {heights.map((h, i) => (
        <Box
          key={i}
          sx={{
            width: 8,
            height: h,
            borderRadius: 4,
            bgcolor: colors[i],
            animation: `${barGrow} 1s ease-in-out infinite`,
            animationDelay: `${i * 0.12}s`,
            transformOrigin: "bottom",
          }}
        />
      ))}
    </Box>
  );
};

export const FilterLoader = () => (
  <Box
    sx={{
      display: "flex",
      flexWrap: "wrap",
      gap: 1.5,
      alignItems: "center",
      p: 2,
      borderRadius: 3,
      bgcolor: "#0f172a",
      border: "1px solid #1e293b",
      width: "100%",
    }}
  >
    {/* Label */}
    <Shim sx={{ width: 55, height: 12, mr: 1 }} />

    {/* Filter chips */}
    {filterWidths.map((w, i) => (
      <Box
        key={i}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.8,
          px: 1.5,
          py: 0.8,
          borderRadius: 10,
          border: "1px solid #1e293b",
          animation: `${slideIn} 0.3s ease both`,
          animationDelay: `${i * 0.07}s`,
        }}
      >
        <Shim sx={{ width: w, height: 13 }} />
        {/* dropdown chevron */}
        <Shim sx={{ width: 10, height: 10, borderRadius: "2px" }} />
      </Box>
    ))}

    {/* Divider */}
    <Box sx={{ width: "1px", height: 28, bgcolor: "#1e293b", mx: 0.5 }} />

    {/* Action buttons */}
    <Shim sx={{ width: 80, height: 34, borderRadius: 2 }} />
    <Shim
      sx={{
        width: 34,
        height: 34,
        borderRadius: "50%",
        animation: `${blink} 1.8s ease-in-out infinite`,
      }}
    />
  </Box>
);

// ─────────────────────────────────────────────────────────────
//  KEYFRAMES
// ─────────────────────────────────────────────────────────────
const fadeUp = keyframes`
  0%   { opacity: 0; transform: translateY(16px); }
  100% { opacity: 1; transform: translateY(0);    }
`;
const scanLine = keyframes`
  0%   { top: 0%; opacity: 0.6; }
  50%  { opacity: 1; }
  100% { top: 100%; opacity: 0; }
`;
const orbit = keyframes`
  0%   { transform: rotate(0deg)   translateX(28px) rotate(0deg);   }
  100% { transform: rotate(360deg) translateX(28px) rotate(-360deg);}
`;

export const CrewLoader = () => {
  const barH = [38, 52, 44, 60, 35, 55, 48, 62, 40, 58, 36, 50];
  const orbitColors = ["#f97316", "#3b82f6", "#22c55e", "#a855f7", "#f59e0b"];
  const orbitDelays = [0, 0.3, 0.6, 0.9, 1.2];
  const orbitAngles = [0, 72, 144, 216, 288];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        bgcolor: "#060e1a",
        p: 3,
        borderRadius: 4,
        animation: `${fadeUp} 0.4s ease both`,
      }}
    >
      {/* ── TOP: Radar orb + stat cards ── */}
      <Box
        sx={{
          display: "flex",
          gap: 3,
          alignItems: "flex-start",
          flexWrap: "wrap",
        }}
      >
        {/* Radar orb */}
        <Box
          sx={{
            position: "relative",
            width: 130,
            height: 130,
            flexShrink: 0,
            borderRadius: "50%",
            border: "1px solid rgba(249,115,22,0.2)",
            bgcolor: "rgba(10,22,40,0.9)",
            overflow: "hidden",
          }}
        >
          {/* Concentric rings */}
          {[90, 60, 32].map((size, i) => (
            <Box
              key={i}
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: size,
                height: size,
                borderRadius: "50%",
                border: `1px solid rgba(249,115,22,${0.08 + i * 0.06})`,
                transform: "translate(-50%,-50%)",
              }}
            />
          ))}
          {/* Cross hairs */}
          {[0, 90].map((r, i) => (
            <Box
              key={i}
              sx={{
                position: "absolute",
                top: "50%",
                left: 0,
                right: 0,
                height: "1px",
                bgcolor: "rgba(249,115,22,0.12)",
                transform: `translateY(-50%) rotate(${r}deg)`,
                transformOrigin: "center",
              }}
            />
          ))}
          {/* Scan line */}
          <Box
            sx={{
              position: "absolute",
              left: 0,
              right: 0,
              height: 2,
              background:
                "linear-gradient(90deg, transparent, rgba(249,115,22,0.7), transparent)",
              animation: `${scanLine} 1.8s ease-in-out infinite`,
            }}
          />
          {/* Orbiting crew dots */}
          {orbitAngles.map((angle, i) => (
            <Box
              key={i}
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: 7,
                height: 7,
                borderRadius: "50%",
                bgcolor: orbitColors[i],
                animation: `${orbit} ${2.5 + i * 0.4}s linear infinite`,
                animationDelay: `${orbitDelays[i]}s`,
                transformOrigin: "0 0",
                transform: `rotate(${angle}deg) translateX(28px) rotate(-${angle}deg)`,
                boxShadow: `0 0 6px ${orbitColors[i]}`,
              }}
            />
          ))}
          {/* Center dot */}
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 10,
              height: 10,
              borderRadius: "50%",
              bgcolor: "#f97316",
              transform: "translate(-50%,-50%)",
              animation: `${pulse} 1.4s ease-in-out infinite`,
              boxShadow: "0 0 10px #f97316",
            }}
          />
        </Box>

        {/* Stat card skeletons */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            minWidth: 200,
          }}
        >
          <Box sx={{ display: "flex", gap: 1.5 }}>
            {[0, 1, 2].map((i) => (
              <Box
                key={i}
                sx={{
                  flex: 1,
                  p: 2,
                  borderRadius: 2.5,
                  bgcolor: "#0f172a",
                  border: "1px solid #1a2a40",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.2,
                  animation: `${slideIn} 0.4s ease both`,
                  animationDelay: `${0.1 + i * 0.1}s`,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Shim sx={{ width: 28, height: 28, borderRadius: "50%" }} />
                  <Shim sx={{ flex: 1, height: 11 }} />
                </Box>
                <Shim sx={{ width: "55%", height: 28 }} />
                <Shim sx={{ width: "80%", height: 7, borderRadius: 4 }} />
              </Box>
            ))}
          </Box>

          {/* Loading label */}
          <Box
            sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 1.5, pl: 0.5 }}
          >
            {/* Equalizer bars */}
            {[18, 28, 22, 34, 18].map((h, i) => (
              <Box
                key={i}
                sx={{
                  width: 6,
                  height: h,
                  borderRadius: 3,
                  bgcolor: i % 2 === 0 ? "#f97316" : "#fb923c",
                  transformOrigin: "bottom",
                  animation: `${barGrow} 0.9s ease-in-out infinite`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
            <Typography
              variant="caption"
              sx={{
                color: "#475569",
                fontFamily: "Montserrat",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                fontSize: "0.8rem",
                fontWeight: 600,
              }}
            >
              Loading crew data…
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* ── MIDDLE: Ripple pulse + chart bars ── */}
      <Box sx={{ display: "flex", gap: 3, alignItems: "center" }}>
        {/* Ripple pulse (from existing RippleLoader pattern) */}
        <Box
          sx={{ position: "relative", width: 56, height: 56, flexShrink: 0 }}
        >
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 12,
              height: 12,
              borderRadius: "50%",
              bgcolor: "#f97316",
              transform: "translate(-50%,-50%)",
              animation: `${pulse} 1.4s ease-in-out infinite`,
              zIndex: 2,
            }}
          />
          {[0, 0.45, 0.9].map((delay, i) => (
            <Box
              key={i}
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: 12,
                height: 12,
                borderRadius: "50%",
                border: "1.5px solid #f97316",
                animation: `${ripple} 1.5s ease-out infinite`,
                animationDelay: `${delay}s`,
              }}
            />
          ))}
        </Box>

        {/* Animated chart bars (from existing ChartLoader pattern) */}
        <Box
          sx={{
            flex: 1,
            height: 72,
            bgcolor: "#0f172a",
            borderRadius: 2.5,
            border: "1px solid #1a2a40",
            p: "10px 16px 8px",
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-end",
              gap: "4px",
              height: 44,
            }}
          >
            {barH.map((h, i) => (
              <Box
                key={i}
                sx={{
                  flex: 1,
                  height: `${h}%`,
                  background:
                    i % 3 === 0
                      ? "linear-gradient(180deg, #f97316 0%, #c2410c 100%)"
                      : i % 3 === 1
                        ? "linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)"
                        : "linear-gradient(180deg, #2d3f55 0%, #1e293b 100%)",
                  borderRadius: "3px 3px 0 0",
                  transformOrigin: "bottom",
                  animation: `${chartBar} 0.65s ease both`,
                  animationDelay: `${i * 0.04}s`,
                }}
              />
            ))}
          </Box>
          {/* X axis */}
          <Box sx={{ display: "flex", gap: "4px" }}>
            {barH.map((_, i) => (
              <Shim key={i} sx={{ flex: 1, height: 6 }} />
            ))}
          </Box>
        </Box>
      </Box>

      {/* ── BOTTOM: Table skeleton ── */}
      <Box
        sx={{
          borderRadius: 2.5,
          bgcolor: "#0f172a",
          border: "1px solid #1a2a40",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            px: 2.5,
            py: 1.6,
            bgcolor: "#0a1628",
            borderBottom: "1px solid #1a2a40",
          }}
        >
          {["8%", "18%", "10%", "14%", "14%", "12%", "10%"].map((w, i) => (
            <Box key={i} sx={{ width: w }}>
              <Shim sx={{ height: 10, width: "75%" }} />
            </Box>
          ))}
        </Box>
        {/* Rows */}
        {[0, 1, 2, 3, 4].map((row) => (
          <Box
            key={row}
            sx={{
              display: "flex",
              gap: 1,
              px: 2.5,
              py: 1.7,
              borderBottom: row < 4 ? "1px solid #0f1e30" : "none",
              alignItems: "center",
              animation: `${slideIn} 0.35s ease both`,
              animationDelay: `${0.15 + row * 0.07}s`,
            }}
          >
            {["8%", "18%", "10%", "14%", "14%", "12%", "10%"].map((w, col) => (
              <Box key={col} sx={{ width: w }}>
                {col === 6 ? (
                  <Shim sx={{ width: "70%", height: 20, borderRadius: 10 }} />
                ) : col === 5 ? (
                  <Shim sx={{ width: "60%", height: 20, borderRadius: 10 }} />
                ) : (
                  <Shim
                    sx={{
                      height: 11,
                      width: `${50 + Math.abs(Math.sin(row * 3 + col) * 35)}%`,
                    }}
                  />
                )}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DEFAULT — full dashboard skeleton preview
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const Loader = () => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      gap: 2.5,
      bgcolor: "#060e1a",
      p: 3,
      borderRadius: 4,
    }}
  >
    <KPILoader />

    {/* <FilterLoader /> */}
    {/* <ChartLoader /> */}
    {/* <TableLoader /> */}
    {/* <DotsLoader /> */}
    {/* <BarLoader /> */}
    {/* <RippleLoader /> */}
  </Box>
);

export default Loader;
