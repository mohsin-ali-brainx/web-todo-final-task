import { PAGINATION } from '../../constants/config';
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '../../api';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Spinner } from '../../components/ui/Spinner';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  selectNotificationFilter,
  selectNotificationPage,
} from '../../store/selectors/uiSelectors';
import { uiActions } from '../../store/slices/uiSlice';
import { EMPTY_STATE_MESSAGES } from '../../constants/ui';
import { extractErrorMessage } from '../../utils/errorHandler';
import type { NotificationFilter } from '../../types/notification.types';
import { NotificationItem } from './components/NotificationItem';

const filterTabs: { value: NotificationFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
];

export const NotificationList: React.FC = () => {
  const dispatch = useAppDispatch();
  const filter = useAppSelector(selectNotificationFilter);
  const page = useAppSelector(selectNotificationPage);

  const {
    data,
    isLoading,
    isFetching,
    error: queryError,
  } = useGetNotificationsQuery({
    unreadOnly: filter === 'unread',
    page,
    limit: PAGINATION.NOTIFICATION_LIMIT,
  });

  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const notifications = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;
  const loading = (isLoading || isFetching) && notifications.length === 0;
  const error = queryError ? extractErrorMessage(queryError) : null;

  const handleRead = (id: string): void => {
    void markRead(id);
  };

  const handleMarkAllRead = (): void => {
    void markAllRead();
  };

  const handleFilterChange = (value: NotificationFilter): void => {
    dispatch(uiActions.setNotificationFilter(value));
  };

  const handlePageChange = (newPage: number): void => {
    dispatch(uiActions.setNotificationPage(newPage));
  };

  if (loading) {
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
