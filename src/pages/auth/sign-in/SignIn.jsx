import {
  Box,
  Button,
  CssBaseline,
  Typography,
  Stack,
  CircularProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import { useEffect, useState, useCallback } from 'react';
import { styled } from '@mui/material/styles';
import MuiCard from '@mui/material/Card';
import backgroundImage from '../../../assets/AIX--BG.png';
import LogoIcon from '../../../assets/apple-touch-icon.png';
import { LOCALHOST_URL } from '../../../constant/path';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../Context/AuthUtils';

// ... (styled components Card, SignInContainer, BackgroundImage remain the same)
const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  minHeight: '360px',
  padding: theme.spacing(5, 4, 4, 4),
  gap: theme.spacing(3),
  margin: 'auto',
  [theme.breakpoints.up('sm')]: {
    maxWidth: '600px',
    minHeight: '400px',
    padding: theme.spacing(6, 5, 5, 5),
    gap: theme.spacing(4),
  },
  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37), 0 1.5px 6px 0 rgba(31, 38, 135, 0.10)',
  background: `linear-gradient(135deg, rgba(255,255,255,0.35) 60%, rgba(200,240,255,0.18) 100%), url(${LogoIcon}) center 8px no-repeat`,
  backgroundSize: `10px, contain`,
  WebkitBackdropFilter: 'blur(18px) saturate(180%)',
  borderRadius: '28px',
  border: '1.5px solid rgba(255,255,255,0.22)',
  transition: 'box-shadow 0.3s, background 0.3s',
  '& .MuiTypography-root': {
    textShadow: '0 2px 12px rgba(31,38,135,0.07)',
    marginTop: '28px',
  },
}));

const SignInContainer = styled(Stack)(({ theme }) => ({
  height: 'calc((1 - var(--template-frame-height, 0)) * 100dvh)',
  minHeight: '100%',
  padding: theme.spacing(2),
  position: 'relative',
  overflow: 'hidden',
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
}));

const BackgroundImage = styled('img')({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  zIndex: -1,
  willChange: 'transform',
});

export default function SignIn() {
  const [loading, setLoading] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const fullText = 'Welcome To StatMach';
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useSelector((state) => state.auth);

  // KEY FIX: Use the new, more reliable state from the context
  const { isInitialAuthCheck } = useAuth();

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const handleCloseSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  // KEY FIX: All hooks are now called at the top level, before any conditional logic.
  // This resolves the "React Hook is called conditionally" error.

  // Redirect to the intended page if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from || '/home';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  // Typing animation effect
  useEffect(() => {
    let currentIndex = 0;
    const typingInterval = setInterval(() => {
      if (currentIndex < fullText.length) {
        setDisplayedText(fullText.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        clearInterval(typingInterval);
      }
    }, 100);
    return () => clearInterval(typingInterval);
  }, []);

  const handleSignIn = () => {
    setLoading(true);
    window.location.href = `${LOCALHOST_URL}`;
  };

  // KEY FIX: Conditional rendering logic is now at the end of the component,
  // after all hooks have been called.
  if (isInitialAuthCheck) {
    return null;
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <>
      <CssBaseline enableColorScheme />
      <SignInContainer direction="column" justifyContent="center" alignItems="center">
        <BackgroundImage src={backgroundImage} alt="Background" />
        <Typography
          component="h1"
          variant="h4"
          sx={{
            width: '100%',
            fontWeight: '700',
            fontSize: 'clamp(6rem, 10vw, 2.15rem)',
            textAlign: 'center',
            fontFamily: 'Montserrat',
            color: 'transparent',
            background: `
              linear-gradient(
                135deg,
                rgba(255, 255, 255, 0.2),
                rgba(255, 255, 255, 0.8),
                rgba(255, 255, 255, 0.2)
              )
            `,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: `
              0 1px 0 rgba(255, 255, 255, 0.5),
              0 2px 0 rgba(255, 255, 255, 0.3),
              0 3px 0 rgba(255, 255, 255, 0.1),
              0 4px 6px rgba(0, 0, 0, 0.1),
              0 8px 12px rgba(0, 0, 0, 0.2)
            `,
            filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.3))',
            transition: 'all 0.3s ease',
            '&:hover': {
              filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.5))',
              textShadow: `
                0 1px 0 rgba(255, 255, 255, 0.7),
                0 2px 0 rgba(255, 255, 255, 0.5),
                0 3px 0 rgba(255, 255, 255, 0.3),
                0 4px 6px rgba(0, 0, 0, 0.2),
                0 8px 12px rgba(0, 0, 0, 0.3)
              `,
            },
          }}
        >
          {displayedText}
          <span
            style={{
              display: displayedText.length < fullText.length ? 'inline' : 'none',
              animation: 'blink 0.7s step-end infinite',
            }}
          >
            |
          </span>
        </Typography>
        <style>
          {`
            @keyframes blink {
              50% {
                opacity: 0;
              }
            }
          `}
        </style>
        <Card
          variant="outlined"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              gap: 2,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Button
              fullWidth
              variant="contained"
              onClick={handleSignIn}
              disabled={loading}
              sx={{
                width: '100%',
                fontWeight: '700',
                fontSize: 'clamp(1rem, 10vw, 2.15rem)',
                textAlign: 'center',
                fontFamily: 'Montserrat',
                color: 'gray',
                background: 'none',
                backgroundClip: 'unset',
                WebkitBackgroundClip: 'unset',
                WebkitTextFillColor: 'unset',
                textShadow: `
                  0 1px 0 rgba(255, 255, 255, 0.7),
                  0 2px 0 rgba(255, 255, 255, 0.5),
                  0 3px 0 rgba(255, 255, 255, 0.3),
                  0 4px 6px rgba(0, 0, 0, 0.2),
                  0 8px 12px rgba(0, 0, 0, 0.3)
                `,
                filter: 'drop-shadow(0 0 8px rgba(25, 118, 210, 0.15))',
                transition: 'all 0.6s ease',
                '&:hover': {
                  filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.5))',
                  color: 'green',
                  textShadow: `
                    0 1px 0 rgba(255, 255, 255, 0.7),
                    0 2px 0 rgba(255, 255, 255, 0.5),
                    0 3px 0 rgba(255, 255, 255, 0.3),
                    0 4px 6px rgba(0, 0, 0, 0.2),
                    0 8px 12px rgba(0, 0, 0, 0.3)
                  `,
                },
              }}
              endIcon={
                !loading ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="25"
                    height="44"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M12 4L10.59 5.41 16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"
                      fill="currentColor"
                    />
                  </svg>
                ) : null
              }
            >
              {loading ? <CircularProgress size={24} color="inerit" /> : 'Sign in with Outlook'}
            </Button>
          </Box>
        </Card>
      </SignInContainer>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
