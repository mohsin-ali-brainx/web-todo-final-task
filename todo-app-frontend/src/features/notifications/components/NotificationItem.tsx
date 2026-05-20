import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { NOTIFICATION_ICONS } from '../../../constants/ui';
import { todoDetailPath } from '../../../constants/routes';
import { formatRelative } from '../../../utils/dateFormatter';
import type { Notification, NotificationType } from '../../../types/notification.types';

interface NotificationItemProps {
  notification: Notification;
  onRead: (id: string) => void;
  compact?: boolean;
}

const typeIcons: Record<NotificationType, string> = {
  TODO_COMPLETED: NOTIFICATION_ICONS.TODO_COMPLETED ?? '✅',
  DEADLINE_REMINDER: NOTIFICATION_ICONS.DEADLINE_24H ?? '⏰',
  DEADLINE_24H: NOTIFICATION_ICONS.DEADLINE_24H ?? '⏰',
  DEADLINE_1H: NOTIFICATION_ICONS.DEADLINE_1H ?? '🚨',
  COLLABORATION_INVITE: NOTIFICATION_ICONS.COLLABORATION_INVITE ?? '👥',
  COLLABORATION_ACCEPTED: NOTIFICATION_ICONS.COLLABORATION_ACCEPTED ?? '🤝',
  SYSTEM: NOTIFICATION_ICONS.SYSTEM ?? '📢',
  TODO_CREATED: '📝',
  TODO_UPDATED: '✏️',
  TODO_DELETED: '🗑️',
  COLLABORATION_REMOVED: '👋',
};

export const NotificationItem = memo(function NotificationItem({
  notification,
  onRead,
  compact = false,
}: NotificationItemProps) {
  const navigate = useNavigate();

  const handleClick = (): void => {
    if (!notification.read) {
      onRead(notification.id);
    }
    if (notification.todoId) {
      navigate(todoDetailPath(notification.todoId));
    }
  };

  return (
    <article
      className={`notification-item ${notification.read ? 'notification-item--read' : 'notification-item--unread'} ${compact ? 'notification-item--compact' : ''}`}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          handleClick();
        }
      }}
      role="button"
      tabIndex={0}
    >
      <span className="notification-item__icon">
        {typeIcons[notification.type] ?? '🔔'}
      </span>
      <div className="notification-item__content">
        <h4 className="notification-item__title">{notification.title}</h4>
        <p className="notification-item__message">{notification.message}</p>
        <time className="notification-item__time">
          {formatRelative(notification.createdAt)}
        </time>
      </div>
    </article>
  );
});
