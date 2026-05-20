import { Spinner } from './ui/Spinner';

export const LoadingPage: React.FC = () => (
  <div className="loading-page" role="status" aria-live="polite">
    <Spinner size="lg" />
    <p className="loading-page__text">Loading your workspace...</p>
  </div>
);
