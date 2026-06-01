import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { useAppSelector } from '../../../store/hooks';
import { selectIsAuthenticated } from '../../../store/selectors/authSelectors';

export const PublicRoute: React.FC = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (isAuthenticated) {
    return <Navigate to={ROUTES.TODOS} replace />;
  }

  return <Outlet />;
};
