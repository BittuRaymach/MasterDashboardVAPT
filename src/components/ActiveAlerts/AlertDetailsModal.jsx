
// AlertDetailsModal.js
import { Box, Dialog, DialogContent, Grow, Typography, IconButton } from "@mui/material";
import { forwardRef } from "react";
import {
  Close as CloseIcon,
  WarningAmberRounded as WarningIcon,
} from "@mui/icons-material";

const AlertDetailsModal = ({ open, onClose, alert, timeZone }) => {
  if (!alert) return null;
  
  const dateField = timeZone === 'UTC' ? 'StartDate' : 'StartDateIst';
  const dateDisplay = alert[dateField] || alert.StartDate || '';
  
  const Transition = forwardRef(function Transition(props, ref) {
    return <Grow ref={ref} {...props} />;
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      PaperProps={{
        sx: {
          borderRadius: 4,
          width: "100%",
          maxWidth: "700px",
          background:
            "linear-gradient(90deg,rgb(176, 119, 214) 0%, rgb(212, 93, 93) 50%, rgb(202, 163, 107) 100%)",
          color: "#F5f5f5",
          boxShadow: 24,
          backdropFilter: "blur(10px)",
          padding: 2,
        },
      }}
    >
      <DialogContent sx={{ p: 3, position: "relative" }}>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: "#F5f5f5",
          }}
        >
          <CloseIcon />
        </IconButton>
        <Box display="flex" alignItems="center" mb={2}>
          <Box
            sx={{
              width: 50,
              height: 50,
              borderRadius: "50%",
              backgroundColor: "rgba(255, 193, 7, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mr: 2,
            }}
          >
            <WarningIcon sx={{ color: "#FFC107", fontSize: 30 }} />
          </Box>
          <Box>
            <Typography
              variant="body1"
              sx={{ 
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
                fontFamily: "Montserrat",
              }}
            >
              {alert.AlertGroup} &middot; {alert.DashboardBucket}
            </Typography>
          </Box>
        </Box>
        <Typography
          variant="h4"
          fontWeight="bold"
          mb={2}
          sx={{ 
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
            fontFamily: "Montserrat",
          }}
        >
          {alert.AlertCategory}
        </Typography>
        <Typography
          variant="subtitle1"
          mb={1}
          sx={{ 
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
            fontFamily: "Montserrat",
          }}
        >
          {alert.AlertGroup === "Crew" ? `CrewID: ${alert.StaffNo}` : ""}
        </Typography>
        <Box display="flex" flexWrap="wrap" gap={4} mb={3}>
          {alert.AlertGroup === "Crew" ? (
            <>
              <Typography sx={{ 
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
                fontFamily: "Montserrat",
              }}>
                Name: {alert.Name}
              </Typography>
              <Typography sx={{ 
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
                fontFamily: "Montserrat",
              }}>
                Rank: {alert.Rank}
              </Typography>
              <Typography sx={{ 
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
                fontFamily: "Montserrat",
              }}>
                Base: {alert.Base}
              </Typography>
              <Typography sx={{ 
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
                fontFamily: "Montserrat",
              }}>
                Fleet: {alert.Fleet}
              </Typography>
              {alert.Function && (
                <Typography
                  sx={{ 
                    textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
                    fontFamily: "Montserrat",
                  }}
                >
                  Function: {alert.Function}
                </Typography>
              )}
            </>
          ) : (
            <>
              <Typography sx={{ 
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
                fontFamily: "Montserrat",
              }}>
                Flight: {alert.FlightNo}
              </Typography>
              <Typography sx={{ 
                textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
                fontFamily: "Montserrat",
              }}>
                Fleet: {alert.Fleet}
              </Typography>
            </>
          )}
          <Typography sx={{ 
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)", 
            fontFamily: "Montserrat",
          }}>
            Date: {dateDisplay}
          </Typography>
        </Box>
        <Typography
          variant="body1"
          sx={{ 
            textShadow: "2px 2px 4px rgba(0, 0, 0, 0.8)",
            fontFamily: "Montserrat",
          }}
        >
          {alert.Alert}
        </Typography>
      </DialogContent>
    </Dialog>
  );
};

export default AlertDetailsModal;