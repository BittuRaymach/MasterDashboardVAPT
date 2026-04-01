// src/components/ServerError.jsx
import { Box, Typography, Button, Container, LinearProgress, Chip } from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { Refresh, BugReport, Router, Flight } from '@mui/icons-material';

// Animations remain the same
const floatAnimation = keyframes`
  0% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(5deg); }
  100% { transform: translateY(0px) rotate(0deg); }
`;
const pulseAnimation = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
`;
const rotateAnimation = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;
const floatReverseAnimation = keyframes`
  0% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(20px) rotate(-5deg); }
  100% { transform: translateY(0px) rotate(0deg); }
`;
const wobbleAnimation = keyframes`
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(5deg); }
  75% { transform: rotate(-5deg); }
`;
const glitchAnimation = keyframes`
  0% { transform: translate(0); }
  20% { transform: translate(-5px, 5px); }
  40% { transform: translate(-5px, -5px); }
  60% { transform: translate(5px, 5px); }
  80% { transform: translate(5px, -5px); }
  100% { transform: translate(0); }
`;
const dataFlowAnimation = keyframes`
  0% { transform: translateX(-100%); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { transform: translateX(100%); opacity: 0; }
`;
const circuitPulse = keyframes`
  0% { opacity: 0.2; }
  50% { opacity: 0.8; }
  100% { opacity: 0.2; }
`;

// Styled components with Air India Express colors
const ErrorContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: theme.spacing(4),
  position: 'relative',
  overflow: 'hidden',
  background: 'linear-gradient(135deg, #003366, #0055a4)', // Air India Express blue gradient
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `radial-gradient(circle at 20% 30%, rgba(224, 0, 43, 0.1) 0%, transparent 25%), // Air India Express red
                        radial-gradient(circle at 80% 70%, rgba(255, 255, 255, 0.1) 0%, transparent 25%)`,
    zIndex: 1,
  },
}));

const ErrorCode = styled(Typography)(({ theme }) => ({
  fontSize: '10rem',
  fontWeight: 900,
  color: '#E4002B', // Air India Express red
  textShadow: '0 0 10px rgba(224, 0, 43, 0.7)', // Red glow
  animation: `${pulseAnimation} 2s infinite, ${glitchAnimation} 5s infinite`,
  zIndex: 2,
  [theme.breakpoints.down('md')]: {
    fontSize: '6rem',
  },
}));

const ErrorMessage = styled(Typography)(({ theme }) => ({
  fontSize: '2rem',
  fontWeight: 700,
  color: '#FFFFFF', // White
  marginBottom: theme.spacing(2),
  zIndex: 2,
  [theme.breakpoints.down('md')]: {
    fontSize: '1.5rem',
  },
}));

const ErrorSubMessage = styled(Typography)(({ theme }) => ({
  fontSize: '1.2rem',
  color: '#E0E0E0', // Light gray
  marginBottom: theme.spacing(4),
  textAlign: 'center',
  maxWidth: '600px',
  zIndex: 2,
  [theme.breakpoints.down('md')]: {
    fontSize: '1rem',
  },
}));

const ActionButtons = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(2),
  zIndex: 2,
  flexWrap: 'wrap',
  justifyContent: 'center',
}));

const StyledButton = styled(Button)(({ theme }) => ({
  padding: theme.spacing(1.5, 3),
  fontWeight: 600,
  borderRadius: '50px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-3px)',
    boxShadow: '0 6px 25px rgba(0, 0, 0, 0.3)',
  },
}));

const FloatingShape = styled(Box)(({ top, left, right, bottom, size, animation, delay, color }) => ({
  position: 'absolute',
  width: size,
  height: size,
  borderRadius: '50%',
  background: color,
  opacity: 0.2,
  top,
  left,
  right,
  bottom,
  animation: `${animation} ${delay}s infinite ease-in-out`,
  zIndex: 1,
}));

const GearIcon = styled(Refresh)(() => ({
  fontSize: '8rem',
  color: 'rgba(255, 255, 255, 0.1)',
  position: 'absolute',
  top: '10%',
  right: '10%',
  animation: `${rotateAnimation} 20s linear infinite`,
  zIndex: 1,
}));

const BrokenIcon = styled(Box)(() => ({
  fontSize: '6rem',
  color: 'rgba(224, 0, 43, 0.2)', // Air India Express red
  position: 'absolute',
  bottom: '10%',
  left: '10%',
  animation: `${wobbleAnimation} 5s infinite ease-in-out`,
  zIndex: 1,
  '&::before': {
    content: '"⚠️"',
    fontSize: 'inherit',
  },
}));

const CircuitLine = styled(Box)(({ top, left, width, height, rotation, delay }) => ({
  position: 'absolute',
  top,
  left,
  width,
  height,
  background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.7), transparent)', // White
  transform: `rotate(${rotation}deg)`,
  transformOrigin: 'left center',
  animation: `${circuitPulse} ${delay}s infinite ease-in-out`,
  zIndex: 1,
}));

const DataFlow = styled(Box)(({ top, delay }) => ({
  position: 'absolute',
  top,
  left: 0,
  width: '100%',
  height: '2px',
  zIndex: 1,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100px',
    height: '100%',
    background: 'linear-gradient(90deg, transparent, #E4002B, transparent)', // Air India Express red
    animation: `${dataFlowAnimation} ${delay}s linear infinite`,
  },
}));

const ErrorDetails = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(2),
  marginBottom: theme.spacing(4),
  zIndex: 2,
}));

const StatusChip = styled(Chip)(({ status }) => ({
  fontWeight: 'bold',
  backgroundColor: status === 'critical' ? 'rgba(224, 0, 43, 0.2)' : // Air India Express red
                  status === 'warning' ? 'rgba(255, 152, 0, 0.2)' : 
                  'rgba(0, 85, 164, 0.2)', // Air India Express blue
  color: status === 'critical' ? '#E4002B' : // Air India Express red
         status === 'warning' ? '#FF9800' : 
         '#0055a4', // Air India Express blue
  border: `1px solid ${status === 'critical' ? '#E4002B' : // Air India Express red
                       status === 'warning' ? '#FF9800' : 
                       '#0055a4'}`, // Air India Express blue
  '& .MuiChip-icon': {
    color: 'inherit',
  },
}));

const ServerError = ({ errorCode = 500, onRetry, onHome }) => {
  const getErrorMessage = () => {
    switch (errorCode) {
      case 500:
        return 'System Malfunction';
      case 502:
        return 'Bad Request';
      case 503:
        return 'Service Temporarily Unavailable';
      case 504:
        return 'Ground Communication Timeout';
      default:
        return 'Aviation System Error';
    }
  };

  const getErrorDescription = () => {
   switch (errorCode) {
  case 500:
    return 'Our aviation system encountered an unexpected technical issue. Our technical team has been notified and is working to resolve the problem.';
  case 502:
    return 'This may be due to temporary network issues between systems.';
  case 503:
    return 'Our aviation system is currently undergoing maintenance or experiencing high traffic. Normal operations will resume shortly.';
  case 504:
    return 'The system did not receive a timely response from ground control. This may be due to network congestion or system overload.';
  default:
    return 'An unexpected error occurred in our aviation system. Our technical team has been alerted and is investigating the issue.';
}

  };

  const getErrorStatus = () => {
    switch (errorCode) {
      case 502:
      case 504:
        return 'warning';
      case 500:
      default:
        return 'critical';
    }
  };

  const getErrorTechnicalDetails = () => {
    switch (errorCode) {
      case 500:
        return 'Error Code: 500 | Exception: Internal Server Exception';
      case 502:
        return 'Error Code: 502 | Exception: Bad Gateway Response';
      case 503:
        return 'Error Code: 503 | Exception: Service Temporarily Unavailable';
      case 504:
        return 'Error Code: 504 | Exception: Gateway Timeout';
      default:
        return 'Error Code: Unknown | Exception: Server Error';
    }
  };

  return (
    <ErrorContainer>
      {/* Circuit lines */}
      <CircuitLine top="20%" left="10%" width="200px" height="2px" rotation="45" delay={3} />
      <CircuitLine top="70%" left="70%" width="150px" height="2px" rotation="-30" delay={4} />
      <CircuitLine top="40%" left="80%" width="180px" height="2px" rotation="60" delay={5} />
      
      {/* Data flow animations */}
      <DataFlow top="25%" delay={3} />
      <DataFlow top="45%" delay={4} />
      <DataFlow top="65%" delay={5} />
      
      {/* Floating background shapes */}
      <FloatingShape 
        top="10%" 
        left="5%" 
        size="80px" 
        animation={floatAnimation} 
        delay={4} 
        color="#E4002B" // Air India Express red
      />
      <FloatingShape 
        top="20%" 
        right="15%" 
        size="60px" 
        animation={floatReverseAnimation} 
        delay={6} 
        color="#0055a4" // Air India Express blue
      />
      <FloatingShape 
        bottom="15%" 
        left="20%" 
        size="100px" 
        animation={floatAnimation} 
        delay={8} 
        color="#FFFFFF" // White
      />
      <FloatingShape 
        bottom="25%" 
        right="10%" 
        size="70px" 
        animation={floatReverseAnimation} 
        delay={5} 
        color="#E4002B" // Air India Express red
      />
      
      {/* Decorative icons */}
      <GearIcon />
      <BrokenIcon />
      
      <Container maxWidth="md" sx={{ textAlign: 'center', zIndex: 2 }}>
        <ErrorCode variant="h1">{errorCode}</ErrorCode>
        <ErrorMessage variant="h2">{getErrorMessage()}</ErrorMessage>
        
        <ErrorDetails>
          <StatusChip 
            icon={errorCode === 502 || errorCode === 504 ? <Router /> : <BugReport />}
            label={getErrorMessage()}
            status={getErrorStatus()}
          />
          
          <ErrorSubMessage variant="body1">
            {getErrorDescription()}
          </ErrorSubMessage>
          
          <Box sx={{ width: '100%', maxWidth: '500px', mt: 2 }}>
            <Typography variant="body2" sx={{ color: '#90caf9', mb: 1, fontFamily: 'monospace' }}>
              {getErrorTechnicalDetails()}
            </Typography>
            <LinearProgress 
              variant="indeterminate" 
              sx={{ 
                height: 6, 
                borderRadius: 3,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: errorCode === 502 || errorCode === 504 ? '#FF9800' : '#E4002B', // Air India Express red
                }
              }} 
            />
          </Box>
        </ErrorDetails>
        
        <ActionButtons>
          <StyledButton 
            variant="contained" 
            color="primary" 
            startIcon={<Refresh />}
            onClick={onRetry}
            sx={{ 
              backgroundColor: '#E4002B', // Air India Express red
              '&:hover': {
                backgroundColor: '#c00024', // Darker red
              }
            }}
          >
            Retry Connection
          </StyledButton>
          <StyledButton 
            variant="outlined" 
            color="secondary" 
            startIcon={<Flight />}
            onClick={onHome}
            sx={{ 
              borderColor: '#FFFFFF', 
              color: '#FFFFFF',
              '&:hover': {
                borderColor: '#E0E0E0',
                backgroundColor: 'rgba(224, 0, 43, 0.1)', // Air India Express red with opacity
              }
            }}
          >
            Return to Terminal
          </StyledButton>
        </ActionButtons>
      </Container>
    </ErrorContainer>
  );
};

export default ServerError;