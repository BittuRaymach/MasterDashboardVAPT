import { Alert, Snackbar } from '@mui/material';
import { AuthContext } from './AuthUtils'; // The hook file
import ServerError from '../components/ErrorPage/ServerError';
import { fetchGetUserAccess } from '../app/features/UserAccess/getUserAccessSlice';
import { fetchUserRequests } from '../app/features/UserRequest/getUserRequestDataSlice';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { LOCALHOST_URL } from '../constant/path';
import { fetchGetUpdatedAt } from '../app/features/LoadDate/getUpdatedAtSlice';
import { setAuth } from '../app/features/AuthSlice/authSlice';
import { api } from '../app/services/api';

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const [userEmail, setUserEmail] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [userName, setUserName] = useState(null);
  const [isDataFetched, setIsDataFetched] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // This is for data fetching AFTER auth is confirmed

  // KEY FIX: A dedicated state to track the very first authentication check.
  // This starts as `true` and is only set to `false` after the initial check completes.
  const [isInitialAuthCheck, setIsInitialAuthCheck] = useState(true);

  const [isAuthenticate, setIsAuthenticate] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [serverError, setServerError] = useState(null);
  const [fetchAttempted, setFetchAttempted] = useState(false);

  const { data: userAccessData } = useSelector((state) => state.getUserAccess);
  const { data: requestedData } = useSelector((state) => state.userRequestData);
  const { data: loadDate } = useSelector((state) => state.updatedAt);
  const { name, email, isAuthenticated, token } = useSelector((state) => state.auth);

  // Sync auth state from Redux to local state
  useEffect(() => {
    setIsAuthenticate(isAuthenticated);
    setAccessToken(token);
    setUserName(name);
    setUserEmail(email);

    if (email !== userEmail) {
      setIsDataFetched(false);
      setFetchAttempted(false);
      setServerError(null);
    }
  }, [isAuthenticated, name, email, token, userEmail]);

  const showSnackbar = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const handleCloseSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const handleRetry = useCallback(() => {
    setServerError(null);
    setIsDataFetched(false);
    setFetchAttempted(false);
    setIsLoading(false);
  }, []);

  const handleGoHome = useCallback(() => {
    setServerError(null);
    window.location.assign('/');
  }, []);

  // Function to fetch user data after authentication is confirmed
  const fetchUserData = useCallback(async () => {
    if (!userEmail || fetchAttempted) return;

    setIsLoading(true);
    setFetchAttempted(true);

    try {
      dispatch(fetchGetUpdatedAt()).unwrap(),
      await Promise.all([
        dispatch(fetchGetUserAccess(userEmail)).unwrap(),
        dispatch(fetchUserRequests(userEmail)).unwrap(),
      ]);
      setIsDataFetched(true);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      if (
        error.status === 502 ||
        error.code === 'ERR_NETWORK' ||
        (error.message && error.message.includes('502'))
      ) {
        setServerError(502);
      } else if (error.response?.status >= 500) {
        setServerError(error.response?.status || 500);
      } else {
        showSnackbar('Failed to load user data. Please try again.', 'error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, userEmail, fetchAttempted, showSnackbar]);

  // KEY FIX: This single useEffect handles the entire initial authentication flow.
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const verifyData = await api.get(`/auth/me`);
        if (verifyData?.data?.authenticated === true && verifyData.data.user) {
          dispatch(
            setAuth({
              name: verifyData.data.user.name,
              email: verifyData.data.user.email,
              isAuthenticated: true,
            }),
          );
        }
      } catch (error) {
        console.error('User is not authenticated or an error occurred.', error);
        // User is not logged in, which is fine. Just ensure state is correct.
        dispatch(setAuth({ isAuthenticated: false, name: null, email: null }));
      } finally {
        // CRITICAL: The initial check is now complete, regardless of the outcome.
        setIsInitialAuthCheck(false);
      }
    };

    checkAuth();
  }, [dispatch]); // Only run once on mount

  // This effect handles fetching user data *after* we know the user is authenticated
  useEffect(() => {
    if (isAuthenticate && userEmail && !isDataFetched) {
      fetchUserData();
    }
  }, [isAuthenticate, userEmail, isDataFetched, fetchUserData]);

  const login = useCallback(() => {
    try {
      window.location.href = `${LOCALHOST_URL}`;
    } catch (error) {
      console.error('Login error:', error);
      showSnackbar('Failed to redirect to login. Please try again.', 'error');
    }
  }, [showSnackbar]);

  const logout = useCallback(() => {
    try {
      dispatch(
        setAuth({
          name: null,
          email: null,
          isAuthenticated: false,
          token: null,
        }),
      );

      setIsDataFetched(false);
      setFetchAttempted(false);
      setServerError(null);

      window.location.assign('/sign-in');
    } catch (error) {
      console.error('Logout error:', error);
      showSnackbar('Failed to logout. Please try again.', 'error');
      window.location.assign('/sign-in');
    }
  }, [dispatch, showSnackbar]);

  if (serverError) {
    return <ServerError errorCode={serverError} onRetry={handleRetry} onHome={handleGoHome} />;
  }

  return (
    <>
      <AuthContext.Provider
        value={{
          userEmail,
          accessToken,
          userName,
          login,
          logout,
          userAccessData,
          requestedData,
          loadDate,
          isLoading,
          isAuthenticate,
          // KEY FIX: Expose the initial check state to the router
          isInitialAuthCheck,
          showSnackbar,
        }}
      >
        {children}
      </AuthContext.Provider>
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};
