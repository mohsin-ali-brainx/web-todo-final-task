import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { useAppSelector } from '../../../store/hooks';
import { selectIsAuthenticated } from '../../../store/selectors/authSelectors';

export const ProtectedRoute: React.FC = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
};
