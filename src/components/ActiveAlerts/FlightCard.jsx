import { Box, Typography, Divider } from "@mui/material";
import { PlaneTakeoff } from "lucide-react";

const FlightCard = ({ alert, onClick, bg, border, timeZone }) => {
  const dateField = timeZone === "UTC" ? "StartDate" : "StartDateIst";
  const dateDisplay = alert[dateField] || "";
  // Shorten FlightNo to first 6 characters
  const shortFlightNo = alert.FlightNo ? alert.FlightNo.slice(0, 6) : "";
  // Additional data: Alert if available
  const alertDesc = alert.Alert || "-";

  return (
    <Box
      onClick={() => onClick(alert)}
      sx={{
        border: `2px solid ${border}`,
        borderRadius: 2,
        p: 1,
        mb: 0.2,
        backgroundColor: bg,
        color: "#002633",
        boxShadow: 2,
        height: "100%",
        width: "100%",
        cursor: "pointer",
        transition: "all 0.3s ease",
        // "&:hover": {
        //   transform: "scale(1.02)",
        //   boxShadow: 4,
        // },
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <Box display="flex" justifyContent="space-between" mb={1}>
        <Typography
          fontWeight="bold"
          fontSize={10}
          sx={{
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
            fontFamily: "Montserrat",
          }}
        >
          {/* ✈️ Flight ({shortFlightNo}) */}
          <PlaneTakeoff size={12} color="#ff0000" /> Flight ({shortFlightNo})
        </Typography>
      </Box>
      <Divider />
      <Box display="flex" justifyContent="space-between">
        <Typography
          fontSize={10}
          sx={{
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
            fontFamily: "Montserrat",
          }}
        >
          {dateDisplay.split(" ")[0]}
        </Typography>
        <Typography
          fontSize={10}
          sx={{
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
            fontFamily: "Montserrat",
          }}
        >
          {dateDisplay.split(" ")[1]}
        </Typography>
      </Box>
      <Divider />
      <Typography
        fontWeight="bold"
        fontSize={10}
        my={1}
        sx={{
          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
          fontFamily: "Montserrat",
        }}
      >
        {alert.AlertCategory}
      </Typography>
      <Divider />
      <Box sx={{ flexGrow: 1 }}>
        <Typography
          fontSize={9}
          mt={0.4}
          sx={{
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.4)",
            fontFamily: "Montserrat",
            fontWeight: "medium",
            color: "#454545",
            wordWrap: "break-word",
            overflowWrap: "break-word",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "block", // changed from -webkit-box to block for wrapping
            whiteSpace: "normal", // allow text to wrap
          }}
        >
          {alertDesc}
        </Typography>
      </Box>
      <Divider />
      <Typography
        fontWeight="bold"
        fontSize={10}
        mt={1}
        sx={{
          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.3)",
          fontFamily: "Montserrat",
        }}
      >
        {alert.Fleet}
      </Typography>
    </Box>
  );
};
export default FlightCard;
