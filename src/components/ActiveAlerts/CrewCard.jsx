import { Box, Typography, Grid, Divider } from '@mui/material';
import { CircleUser } from 'lucide-react';
const CrewCard = ({ alert, onClick, bg, border, timeZone }) => {
  const dateField = timeZone === 'UTC' ? 'StartDate' : 'StartDateIst';
  const dateDisplay = alert[dateField] || '';
  // Shorten StaffNo to first 10 characters
  const shortStaffNo = alert.StaffNo ? alert.StaffNo.slice(0, 10) : '';
  // Additional data: Alert if available
  const alertDesc = alert.Alert || '-';

  return (
    <Box
      onClick={() => onClick(alert)}
      sx={{
        border: `2px solid ${border}`,
        borderRadius: 2,
        p: 1,
        mb: 4,
        backgroundColor: bg,
        color: '#002633',
        boxShadow: 2,
        height: '100%',
        width: '100%',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Box display="flex" justifyContent="space-between">
        <Typography
          fontWeight="bold"
          fontSize={10}
          sx={{
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.4)',
            fontFamily: 'Montserrat',
          }}
        >
          <CircleUser size={12} color="#ff0000" /> Crew ({shortStaffNo})
        </Typography>
        <Typography
          fontWeight="bold"
          fontSize={10}
          sx={{
            fontFamily: 'Montserrat',
            color: '#157ACB',
          }}
        >
          ({alert.FunctionCode})
        </Typography>
      </Box>
      <Divider />
      <Box display="flex" justifyContent="space-between" my={-1}>
        <Typography
          fontSize={10}
          sx={{
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)',
            fontFamily: 'Montserrat',
          }}
        >
          {dateDisplay.split(' ')[0]}
        </Typography>
        <Typography
          fontSize={10}
          sx={{
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)',
            fontFamily: 'Montserrat',
          }}
        >
          {dateDisplay.split(' ')[1]}
        </Typography>
      </Box>
      <Divider />
      <Typography
        fontSize={10}
        fontWeight="bold"
        sx={{
          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.4)',
          fontFamily: 'Montserrat',
        }}
      >
        {alert.AlertCategory}
      </Typography>
      <Divider />
      <Box my={-1}>
        <Typography
          fontSize={11}
          fontWeight="bold"
          textTransform="uppercase"
          sx={{
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.4)',
            fontFamily: 'Montserrat',
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: 'block', // changed from -webkit-box to block for wrapping
            whiteSpace: 'normal', // allow text to wrap
          }}
        >
          {alert.Name}
        </Typography>
        <Divider />
        <Typography
          fontSize={10}
          mt={0.4}
          sx={{
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.4)',
            fontFamily: 'Montserrat',
            fontWeight: 'medium',
            color: '#454545',
            wordWrap: 'break-word',
            overflowWrap: 'break-word',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: 'block', // changed from -webkit-box to block for wrapping
            whiteSpace: 'normal', // allow text to wrap
          }}
        >
          {alertDesc}
        </Typography>
      </Box>
      <Divider />

      <Grid container spacing={2}>
        <Grid size={{ xs: 6 }}>
          <Typography
            align="right"
            fontSize={8}
            fontWeight="bold"
            sx={{
              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.4)',
              fontFamily: 'Montserrat',
            }}
          >
            {alert.Rank}
          </Typography>
        </Grid>
        <Grid size={{ xs: 6 }}>
          <Typography
            fontSize={8}
            fontWeight="bold"
            sx={{
              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.4)',
              fontFamily: 'Montserrat',
            }}
          >
            {alert.Base}
          </Typography>
        </Grid>
        <Grid size={{ xs: 6 }}>
          <Typography
            align="right"
            fontSize={8}
            fontWeight="bold"
            sx={{
              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.4)',
              fontFamily: 'Montserrat',
            }}
          >
            {alert.Fleet}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
};
export default CrewCard;
