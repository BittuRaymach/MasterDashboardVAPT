import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import CombineRoutes from './Routes';
import { useAuth } from '../Context/AuthUtils';
import NotAuthorized from '../components/ErrorPage/NotAuthorized';
import { Suspense } from 'react';
import Preloader from '../components/Loader/Preloader';

const Routing = () => {
  const allRoutes = CombineRoutes();
  const { userAccessData, isAuthenticate, isInitialAuthCheck, isLoading } = useAuth();

  // 1. Show a full-page loader during the very first authentication check.
  // This prevents the SignIn page from flickering on load/reload.
  if (isInitialAuthCheck) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <Preloader />
      </Box>
    );
  }

  // 2. KEY FIX: Show a loader if the user is authenticated BUT their access data
  // is not yet available OR is still being loaded. This is the critical fix.
  // It closes the timing gap that causes the NotAuthorized flicker.
  if (isAuthenticate && (!userAccessData || userAccessData.length === 0 || isLoading)) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <Preloader />
      </Box>
    );
  }

  // 3. Now that all checks are complete, we can safely render the routes.
  return (
    <BrowserRouter>
      <Routes>
        {allRoutes.map((route) => {
          const hasAccess = (accessKey) => {
            // If the route doesn't require an access key, allow it.
            if (!accessKey) return true;

            // If the user is not authenticated, deny access.
            if (!isAuthenticate) return false;

            // If userAccessData is not yet available, deny access.
            // This condition is now handled by the loading check above, but is a good safeguard.
            if (!userAccessData || !userAccessData[0]?.viewer_dashboards) return false;

            const viewerDashboards = userAccessData[0].viewer_dashboards
              .split(',')
              .map((item) => item.trim());

            return viewerDashboards.includes(accessKey);
          };

          const userHasAccess = hasAccess(route.accessKey);

          return (
            <Route
              key={route.path}
              path={route.path}
              element={
                <Suspense fallback={<Preloader />}>
                  {userHasAccess ? (
                    route.element
                  ) : isAuthenticate ? (
                    <NotAuthorized />
                  ) : (
                    <Navigate to="/sign-in" replace state={{ from: route.path }} />
                  )}
                </Suspense>
              }
            />
          );
        })}
        <Route path="*" element={<Navigate to="/not-authorized" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Routing;
