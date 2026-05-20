import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { TIMING } from '../../constants/config';
import { useDebounce } from '../../hooks/useDebounce';
import { useAuth } from '../../hooks/useAuth';
import { NotificationBell } from '../../features/notifications/components/NotificationBell';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { selectTodoFilters } from '../../store/selectors/todoSelectors';
import { todoActions } from '../../store/slices/todoSlice';
import { uiActions } from '../../store/slices/uiSlice';
import { Avatar } from '../ui/Avatar';
import { Dropdown } from '../ui/Dropdown';

export const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user, logout } = useAuth();
  const filters = useAppSelector(selectTodoFilters);
  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, TIMING.DEBOUNCE_SEARCH_MS);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      dispatch(todoActions.setFilters({ search: debouncedSearch }));
      dispatch(todoActions.setPage(1));
    }
  }, [debouncedSearch, filters.search, dispatch]);

  const handleLogout = (): void => {
    logout();
  };

  const toggleMobileSidebar = (): void => {
    dispatch(uiActions.setMobileSidebarOpen(true));
  };

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={toggleMobileSidebar}
          aria-label="Open menu"
        >
          ☰
        </button>
        <Link to={ROUTES.TODOS} className="navbar__brand">
          <span className="navbar__logo">✓</span>
          <span className="navbar__title">TodoApp</span>
        </Link>
      </div>

      <div className="navbar__search-wrap">
        <input
          type="search"
          className="navbar__search"
          placeholder="Search todos..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Search todos"
        />
        {searchInput && (
          <button
            type="button"
            className="navbar__search-clear"
            onClick={() => setSearchInput('')}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      <nav className="navbar__nav">
        <NotificationBell />
      </nav>

      <div className="navbar__user">
        {user && (
          <Dropdown
            trigger={
              <div className="navbar__user-trigger">
                <Avatar name={user.name} size="sm" />
                <span className="navbar__user-name">{user.name}</span>
              </div>
            }
          >
            <Link to={ROUTES.COLLABORATION_PENDING} className="dropdown__item">
              Invitations
            </Link>
            <Link to={ROUTES.NOTIFICATIONS} className="dropdown__item">
              Notifications
            </Link>
            <button type="button" className="dropdown__item" onClick={handleLogout}>
              Sign out
            </button>
          </Dropdown>
        )}
      </div>
    </header>
  );
};
