import { Link } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';

export const NotFoundPage: React.FC = () => (
  <div className="not-found-page">
    <h1 className="not-found-page__code">404</h1>
    <h2 className="not-found-page__title">Page not found</h2>
    <p className="not-found-page__message">
      The page you are looking for does not exist or has been moved.
    </p>
    <Link to={ROUTES.TODOS} className="not-found-page__link">
      Back to todos
    </Link>
  </div>
);
