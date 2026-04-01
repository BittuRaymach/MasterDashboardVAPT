import { useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../Context/AuthUtils';
import Preloader from '../components/Loader/Preloader';
import { Suspense } from 'react';
import SeoHeader from '../components/SeoHeader';

const PrivateRoutes = ({ Component, title }) => {
  const { isAuthenticate, isLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Only redirect to sign-in if not authenticated and not currently on the sign-in page
    if (!isLoading && !isAuthenticate && location.pathname !== '/sign-in') {
      navigate('/sign-in', { replace: true, state: { from: location.pathname } });
    }
  }, [isAuthenticate, isLoading, navigate, location]);

  if (isLoading) {
    return <Preloader />;
  }

  if (!isAuthenticate) {
    return null; // Render nothing while redirecting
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

export default PrivateRoutes;
