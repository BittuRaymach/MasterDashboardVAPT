import { useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../Context/AuthUtils';
import Preloader from '../components/Loader/Preloader';
import { Suspense } from 'react';
import SeoHeader from '../components/SeoHeader';

const PublicRoutes = ({ Component, title }) => {
  const { isAuthenticate, isLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Only redirect to home if authenticated and on a public route like sign-in
    if (!isLoading && isAuthenticate && location.pathname === '/sign-in') {
      // If there's a saved location in state, go there instead of home
      const from = location.state?.from || '/home';
      navigate(from, { replace: true });
    }
  }, [isAuthenticate, isLoading, navigate, location]);

  if (isLoading) {
    return <Preloader />;
  }

  return (
    <>
      <SeoHeader title={title} />
      <Suspense fallback={<Preloader />}>
        <Component />
      </Suspense>
    </>
  );
};

export default PublicRoutes;
