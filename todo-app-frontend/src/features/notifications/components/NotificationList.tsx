import { useEffect } from 'react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Spinner } from '../../../components/ui/Spinner';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  selectNotificationFetchState,
  selectNotificationFilter,
  selectNotificationPagination,
  selectNotifications,
} from '../../../store/selectors/notificationSelectors';
import { notificationActions } from '../../../store/slices/notificationSlice';
import { EMPTY_STATE_MESSAGES } from '../../../constants/ui';
import type { NotificationFilter } from '../../../types/notification.types';
import { NotificationItem } from './NotificationItem';

const filterTabs: { value: NotificationFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
];

export const NotificationList: React.FC = () => {
  const dispatch = useAppDispatch();
  const notifications = useAppSelector(selectNotifications);
  const filter = useAppSelector(selectNotificationFilter);
  const { page, totalPages } = useAppSelector(selectNotificationPagination);
  const { loading, error } = useAppSelector(selectNotificationFetchState);

  useEffect(() => {
    dispatch(notificationActions.fetchNotificationsRequest({ page: 1 }));
    dispatch(notificationActions.fetchUnreadCountRequest());
  }, [dispatch]);

  const handleRead = (id: string): void => {
    dispatch(notificationActions.markNotificationReadRequest(id));
  };

  const handleMarkAllRead = (): void => {
    dispatch(notificationActions.markAllNotificationsReadRequest());
  };

  const handleFilterChange = (value: NotificationFilter): void => {
    dispatch(notificationActions.setNotificationFilter(value));
  };

  const handlePageChange = (newPage: number): void => {
    dispatch(notificationActions.setNotificationPage(newPage));
  };

  if (loading && notifications.length === 0) {
    return (
      <div className="notification-list__loading">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="notification-list">
      <header className="notification-list__header">
        <h1>Notifications</h1>
        {notifications.some((n) => !n.read) && (
          <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
            Mark all read
          </Button>
        )}
      </header>

      <div className="notification-list__filters" role="tablist">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={filter === tab.value}
            className={`notification-list__filter ${filter === tab.value ? 'notification-list__filter--active' : ''}`}
            onClick={() => handleFilterChange(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <p className="notification-list__error">{error}</p>}

      {notifications.length === 0 ? (
        <EmptyState
          icon={<span>✓</span>}
          title={EMPTY_STATE_MESSAGES.NOTIFICATIONS}
          description="No notifications to show"
        />
      ) : (
        <>
          <div className="notification-list__items">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onRead={handleRead}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="notification-list__pagination">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </Button>
              <span>
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
