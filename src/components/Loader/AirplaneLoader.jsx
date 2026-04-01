import { Box, Typography, keyframes } from "@mui/material";
import AirplanemodeActiveIcon from '@mui/icons-material/AirplanemodeActive';

// Define the flying animation
const flyAnimation = keyframes`
  0% {
    transform: translateX(-100%) translateY(0) rotate(10deg);
  }
  25% {
    transform: translateX(-50%) translateY(-20px) rotate(0deg);
  }
  50% {
    transform: translateX(0) translateY(0) rotate(-10deg);
  }
  75% {
    transform: translateX(50%) translateY(-20px) rotate(0deg);
  }
  100% {
    transform: translateX(100%) translateY(0) rotate(10deg);
  }
`;

const AirplaneLoader = ({ message = "Loading Data..." }) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100%",
        gap: 2,
        // bgcolor: "white",
        borderRadius: 2,
        p: 3
      }}
    >
      <Box
        sx={{
          animation: `${flyAnimation} 3s infinite ease-in-out`,
          color: "#c71b27ff",
          display: "flex",
          alignItems: "center",
          gap: 2,
          "& svg": {
            fontSize: 48,
            filter: "drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.15))"
          }
        }}
      >
        <AirplanemodeActiveIcon />
      </Box>
      <Typography
        variant="h6"
        sx={{
          fontFamily: "Montserrat",
          color: "#666",
          textAlign: "center",
          mt: 2
        }}
      >
        {message}
      </Typography>
    </Box>
  );
};

export default AirplaneLoader; 