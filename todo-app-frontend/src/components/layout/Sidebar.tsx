import { Link, useLocation } from 'react-router-dom';
import {
  useGetPendingInvitesQuery,
  useGetUnreadCountQuery,
} from '../../api';
import { ROUTES, isTodosPath } from '../../constants/routes';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { selectMobileSidebarOpen } from '../../store/selectors/uiSelectors';
import { uiActions } from '../../store/slices/uiSlice';
import { Badge } from '../ui/Badge';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  badge?: number;
}

export const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { data: unreadData } = useGetUnreadCountQuery();
  const { data: pendingInvites = [] } = useGetPendingInvitesQuery();
  const mobileOpen = useAppSelector(selectMobileSidebarOpen);

  const unreadCount = unreadData?.count ?? 0;
  const pendingInvitesCount = pendingInvites.length;

  const navItems: NavItem[] = [
    { path: ROUTES.TODOS, label: 'All Todos', icon: '📋' },
    { path: ROUTES.CATEGORIES, label: 'Categories', icon: '🏷️' },
    {
      path: ROUTES.COLLABORATION_PENDING,
      label: 'Invitations',
      icon: '👥',
      badge: pendingInvitesCount,
    },
    {
      path: ROUTES.NOTIFICATIONS,
      label: 'Notifications',
      icon: '🔔',
      badge: unreadCount,
    },
  ];

  const handleNavClick = (): void => {
    dispatch(uiActions.setMobileSidebarOpen(false));
  };

  return (
    <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`}>
      <nav className="sidebar__nav">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path === ROUTES.TODOS && isTodosPath(location.pathname));

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
              onClick={handleNavClick}
            >
              <span className="sidebar__icon">{item.icon}</span>
              <span className="sidebar__label">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <Badge variant="primary" className="sidebar__badge">
                  {item.badge > 99 ? '99+' : item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
