import { useRef, useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Stack,
} from "@mui/material";
import { Menu, RefreshCcw } from "lucide-react";

// ─── Animated Sliding Toggle Switch ──────────────────────────────────────────
const TABS = ["Overview", "Crew"]; //? "Productivity"

const AnimatedToggle = ({ value, onChange }) => {
  const [indicatorStyle, setIndicatorStyle] = useState({
    width: 0,
    transform: "translateX(0px)",
  });
  const containerRef = useRef(null);
  const tabRefs = useRef([]);

  useEffect(() => {
    const activeEl = tabRefs.current[value];
    const container = containerRef.current;
    if (!activeEl || !container) return;

    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();

    setIndicatorStyle({
      width: activeRect.width,
      transform: `translateX(${activeRect.left - containerRect.left - 4}px)`,
    });
  }, [value]);

  return (
    <Box
      ref={containerRef}
      sx={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        bgcolor: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(40, 245, 211, 0.64)",
        borderRadius: "14px",
        p: "4px",
      }}
    >
      {/* Sliding orange pill */}
      <Box
        sx={{
          position: "absolute",
          top: 4,
          left: 4,
          height: "calc(100% - 8px)",
          borderRadius: "10px",
          bgcolor: "#f97316",
          boxShadow:
            "0 0 14px rgba(249,115,22,0.5), 0 2px 8px rgba(249,115,22,0.35)",
          transition:
            "transform 0.38s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.38s cubic-bezier(0.34, 1.56, 0.64, 1)",
          zIndex: 0,
          ...indicatorStyle,
        }}
      />

      {TABS.map((label, i) => (
        <Box
          key={label}
          ref={(el) => (tabRefs.current[i] = el)}
          onClick={() => onChange(i)}
          sx={{
            position: "relative",
            zIndex: 1,
            px: 3,
            py: 1,
            borderRadius: "10px",
            cursor: "pointer",
            userSelect: "none",
            fontFamily: "Montserrat",
            fontSize: "0.9rem",
            fontWeight: value === i ? 650 : 500,
            color: value === i ? "#ffffff" : "#94a3b8",
            transition: "color 0.25s ease",
            whiteSpace: "nowrap",
            "&:hover": {
              color: value === i ? "#ffffff" : "#cbd5e1",
            },
          }}
        >
          {label}
        </Box>
      ))}
    </Box>
  );
};

// ─── Header ───────────────────────────────────────────────────────────────────
const Header = ({
  tab,
  onChange,
  toggleSidebar,
  RosterStabilityDashboardLastUpdate,
}) => (
  <AppBar
    position="static"
    elevation={0}
    sx={{
      bgcolor: "#0f172a",
      borderBottom: "1px solid #1e293b",
      backdropFilter: "blur(8px)",
    }}
  >
    <Toolbar
      sx={{
        minHeight: { xs: 64, md: 72 },
        px: { xs: 2, md: 4 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
      }}
    >
      {/* Left: Hamburger + Title + Subtitle */}
      <Stack direction="row" alignItems="center" spacing={2.5}>
        <IconButton
          onClick={toggleSidebar}
          sx={{
            color: "#f8fafc",
            p: 1,
            "&:hover": { bgcolor: "rgba(248, 250, 252, 0.1)" },
          }}
          size="large"
          edge="start"
          aria-label="open sidebar"
        >
          <Menu size={35} strokeWidth={2.5} />
        </IconButton>

        <Box>
          <Typography
            variant="h6"
            component="div"
            fontWeight={600}
            sx={{
              fontFamily: "Montserrat",
              color: "#f8fafc",
              letterSpacing: "-0.02em",
              lineHeight: 1.1,
            }}
          >
            Roster Stability Dashboard
          </Typography>

          <Typography
            variant="caption"
            sx={{
              fontFamily: "Montserrat",
              color: "#94a3b8",
              fontWeight: 400,
              display: { xs: "none", sm: "block" },
              mt: 0.25,
            }}
          >
            Published vs Actual Roster Performance
          </Typography>
        </Box>
      </Stack>

      {/* Center: Animated Sliding Toggle */}
      <AnimatedToggle value={tab} onChange={onChange} />

      {/* Right: Last updated */}
      <Stack
        direction="column"
        alignItems="flex-end"
        spacing={0.3}
        sx={{
          color: "#94a3b8",
          fontSize: "0.8125rem",
          display: { xs: "none", md: "flex" },
          whiteSpace: "nowrap",
          fontFamily: "Montserrat",
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <RefreshCcw size={16} />
          <Typography variant="caption" fontWeight={400}>
            Dashboard displays data as of D‑1.
          </Typography>
        </Stack>

        <Typography variant="caption" fontWeight={400}>
          Last updated:{" "}
          {RosterStabilityDashboardLastUpdate
            ? new Date(RosterStabilityDashboardLastUpdate).toLocaleString()
            : "N/A"}
        </Typography>
      </Stack>
    </Toolbar>
  </AppBar>
);

export default Header;
