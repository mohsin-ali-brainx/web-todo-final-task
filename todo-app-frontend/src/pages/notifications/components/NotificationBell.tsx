import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PAGINATION } from '../../../constants/config';
import { ROUTES } from '../../../constants/routes';
import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '../../../api';
import { EMPTY_STATE_MESSAGES } from '../../../constants/ui';
import { useClickOutside } from '../../../hooks/useClickOutside';
import { NotificationItem } from './NotificationItem';

export const NotificationBell: React.FC = () => {
  const { data: unreadData } = useGetUnreadCountQuery();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: notificationsData } = useGetNotificationsQuery(
    { page: 1, limit: PAGINATION.NOTIFICATION_LIMIT },
    { skip: !open },
  );

  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const unreadCount = unreadData?.count ?? 0;
  const recent = (notificationsData?.data ?? []).slice(0, 5);

  useClickOutside(containerRef, () => setOpen(false));

  const handleRead = (id: string): void => {
    void markRead(id);
  };

  const handleMarkAllRead = (): void => {
    void markAllRead();
  };

  return (
    <div className="notification-bell-wrap" ref={containerRef}>
      <button
        type="button"
        className="notification-bell"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
      >
        <span className="notification-bell__icon">🔔</span>
        {unreadCount > 0 && (
          <span className="notification-bell__badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notification-dropdown">
          <header className="notification-dropdown__header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                className="notification-dropdown__mark-all"
                onClick={handleMarkAllRead}
              >
                Mark all read
              </button>
            )}
          </header>

          <div className="notification-dropdown__list">
            {recent.length === 0 ? (
              <p className="notification-dropdown__empty">
                {EMPTY_STATE_MESSAGES.NOTIFICATIONS}
              </p>
            ) : (
              recent.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onRead={handleRead}
                  compact
                />
              ))
            )}
          </div>

          <footer className="notification-dropdown__footer">
            <Link
              to={ROUTES.NOTIFICATIONS}
              className="notification-dropdown__view-all"
              onClick={() => setOpen(false)}
            >
              View all
            </Link>
          </footer>
        </div>
      )}
    </div>
  );
};
