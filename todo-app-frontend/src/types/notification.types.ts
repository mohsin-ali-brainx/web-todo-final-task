export type NotificationType =
  | 'TODO_CREATED'
  | 'TODO_UPDATED'
  | 'TODO_DELETED'
  | 'TODO_COMPLETED'
  | 'DEADLINE_REMINDER'
  | 'DEADLINE_24H'
  | 'DEADLINE_1H'
  | 'COLLABORATION_INVITE'
  | 'COLLABORATION_ACCEPTED'
  | 'COLLABORATION_REMOVED'
  | 'SYSTEM';

export type NotificationFilter = 'all' | 'unread';

export interface Notification {
  id: string;
  userId: string;
  todoId: string | null;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  data: Record<string, unknown> | null;
  createdAt: string;
}

export interface NotificationQueryParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}
