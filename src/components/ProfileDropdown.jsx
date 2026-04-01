import { useState } from 'react';
import { IconButton, Menu, MenuItem, Box, Typography, Avatar } from '@mui/material';
import ProfileSettingsModal from './ProfileSettingsModal';
// import   { useAuth } from "../Context/AuthUtils.jsx"
import { LOGOUT_URL } from '../constant/path.js';
import { useSelector } from 'react-redux';

const ProfileDropdown = ({ showUserName }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  // const { logout } = useAuth();
  const { email } = useSelector((state) => state.auth);

  const userName = (() => {
    return email ? email.split('@')[0].replace(/[._-]/g, ' ') : '';
  })();

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleProfileSettings = () => {
    handleMenuClose();
    setIsProfileModalOpen(true);
  };

  const handleLogout = () => {
    handleMenuClose();
    // logout()
    window.location.href = LOGOUT_URL;
  };

  return (
    <Box display="flex" alignItems="center">
      {showUserName && (
        <Typography
          variant="body1"
          sx={{
            marginLeft: 1,
            color: '#fff',
            fontFamily: 'Montserrat',
            fontWeight: 'medium',
            textTransform: 'uppercase',
          }}
        >
          {userName}
        </Typography>
      )}
      <IconButton onClick={handleMenuClick} size="medium" color="inherit" sx={{ marginLeft: 1 }}>
        <Avatar
          sx={{
            width: 45,
            height: 45,
            objectFit: 'cover',
            backgroundColor: '#1D3B6F',
            color: '#fff',
            fontSize: '1rem',
            fontFamily: 'Montserrat',
          }}
        >
          {userName ? userName.charAt(0).toUpperCase() : ''}
        </Avatar>
      </IconButton>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleProfileSettings} sx={{ fontFamily: 'Montserrat' }}>
          Profile Settings
        </MenuItem>
        <MenuItem onClick={handleLogout} sx={{ fontFamily: 'Montserrat' }}>
          Logout
        </MenuItem>
      </Menu>

      <ProfileSettingsModal
        open={isProfileModalOpen}
        handleClose={() => setIsProfileModalOpen(false)}
        userInfo={{ name: userName }}
      />
    </Box>
  );
};

export default ProfileDropdown;
