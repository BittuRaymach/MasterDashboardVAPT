import { useEffect, useState } from "react";
import {
  Modal,
  Box,
  TextField,
  Avatar,
  CircularProgress,
} from "@mui/material";

const ProfileSettingsModal = ({ open, handleClose, userInfo }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get email from localStorage and derive name
    const email = localStorage.getItem("userEmail") || "";
    const derivedName = email ? email.split("@")[0].replace(/[._-]/g, " ") : "";
    
    setFormData({
      fullName: userInfo?.name || derivedName,
      email: email,
    });
    setLoading(false);
  }, [userInfo]);

  const handleOnChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };


  return (
    <Modal open={open} onClose={handleClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 4,
          borderRadius: 2,
          maxWidth: 400,
          width: "90%",
        }}
      >
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center">
            <CircularProgress sx={{ color: "#ff6423" }} />
          </Box>
        ) : (
          <>
            {/* Avatar with edit button */}
            <Box position="relative" display="inline-block" mx="auto" mb={2}>
              <Avatar
                sx={{ width: 100, height: 100, backgroundColor: "#1D3B6F" }}
                // src={image}
              >
                {formData.fullName.charAt(0).toUpperCase()}
              </Avatar>
              {/* <label htmlFor="icon-button-file">
                <input
                  accept="image/*"
                  id="icon-button-file"
                  type="file"
                  style={{ display: "none" }}
                  onChange={handleImageUpload}
                />
                <IconButton
                  sx={{
                    position: "absolute",
                    bottom: -10,
                    right: -10,
                    backgroundColor: "white",
                    borderRadius: "50%",
                    border: "1px solid",
                  }}
                  color="primary"
                  component="span"
                >
                  <PhotoCamera />
                </IconButton>
              </label> */}
            </Box>

            {/* Input fields */}
            <Box display="flex" flexDirection="column" gap={2} marginTop={2}>
              <TextField
                id="fullName"
                label="Full Name"
                variant="outlined"
                value={formData.fullName}
                onChange={handleOnChange}
                fullWidth
                disabled
                sx={{ fontFamily: "Montserrat", }}
              />
              <TextField
                id="email"
                label="Email"
                variant="outlined"
                value={formData.email}
                fullWidth
                disabled
                sx={{ fontFamily: "Montserrat" }}
              />
            </Box>
          </>
        )}
      </Box>
    </Modal>
  );
};

export default ProfileSettingsModal;