import { Outlet } from 'react-router-dom';
import { ErrorBoundary } from '../ErrorBoundary';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useSocket } from '../../hooks/useSocket';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { selectMobileSidebarOpen } from '../../store/selectors/uiSelectors';
import { uiActions } from '../../store/slices/uiSlice';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export const AppLayout: React.FC = () => {
  useSocket();
  useKeyboardShortcuts();
  const dispatch = useAppDispatch();
  const mobileSidebarOpen = useAppSelector(selectMobileSidebarOpen);

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-layout__body">
        <Sidebar />
        {mobileSidebarOpen && (
          <button
            type="button"
            className="app-layout__backdrop"
            onClick={() => dispatch(uiActions.setMobileSidebarOpen(false))}
            aria-label="Close menu"
          />
        )}
        <main className="app-layout__main">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};
