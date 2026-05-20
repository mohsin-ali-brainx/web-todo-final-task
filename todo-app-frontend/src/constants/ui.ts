export const PRIORITY_OPTIONS = ['low', 'medium', 'high'] as const;
export type Priority = (typeof PRIORITY_OPTIONS)[number];

export const FILTER_OPTIONS = ['all', 'active', 'done'] as const;
export type FilterOption = (typeof FILTER_OPTIONS)[number];

export const PRIORITY_FILTER_OPTIONS = ['all', 'low', 'medium', 'high'] as const;
export type PriorityFilterOption = (typeof PRIORITY_FILTER_OPTIONS)[number];

export const SORT_OPTIONS = ['date', 'priority', 'title'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const SORT_ORDER = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDER)[number];

export const COLLABORATOR_ROLES = ['viewer', 'editor'] as const;
export type CollaboratorRoleOption = (typeof COLLABORATOR_ROLES)[number];

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const SOCKET_EVENTS = {
  TODO_CREATED: 'todo:created',
  TODO_UPDATED: 'todo:updated',
  TODO_DELETED: 'todo:deleted',
  TODO_TOGGLE: 'todo:toggle',
  NOTIFICATION_NEW: 'notification:new',
  COLLABORATION_INVITE: 'collaboration:invite',
  COLLABORATION_ACCEPTED: 'collaboration:accepted',
  COLLABORATION_REMOVED: 'collaboration:removed',
} as const;

export const EMPTY_STATE_MESSAGES = {
  TODOS: 'Start your day! Add your first todo',
  NOTIFICATIONS: "You're all caught up! ✓",
  COLLABORATORS: 'Invite teammates to collaborate',
  PENDING_INVITES: 'No pending invitations',
  SEARCH_RESULTS: 'No todos match your search',
  CATEGORIES: 'No categories yet',
} as const;

export const ERROR_MESSAGES = {
  GENERIC: 'Something went wrong. Please try again.',
  NETWORK: 'Network error. Check your connection.',
  UNAUTHORIZED: 'Session expired. Please login again.',
  FORBIDDEN: 'You do not have permission for this action.',
  NOT_FOUND: 'Resource not found.',
  VALIDATION: 'Please check the form for errors.',
  UNEXPECTED: 'An unexpected error occurred',
} as const;

export const SUCCESS_MESSAGES = {
  TODO_CREATED: 'Todo created successfully!',
  TODO_UPDATED: 'Todo updated successfully!',
  TODO_DELETED: 'Todo deleted.',
  CATEGORY_CREATED: 'Category created!',
  CATEGORY_UPDATED: 'Category updated!',
  CATEGORY_DELETED: 'Category deleted.',
  INVITE_SENT: 'Invitation sent!',
  INVITE_ACCEPTED: 'Invitation accepted!',
  PASSWORD_RESET: 'Password reset successfully!',
  EMAIL_VERIFIED: 'Email verified successfully!',
  PROFILE_UPDATED: 'Profile updated!',
} as const;

export const CONFIRM_MESSAGES = {
  DELETE_TODO: 'Delete this todo?',
  DELETE_CATEGORY:
    'Delete this category? Todos using it will be uncategorized.',
  REMOVE_COLLABORATOR: 'Remove this collaborator?',
} as const;

export const NOTIFICATION_ICONS: Record<string, string> = {
  TODO_COMPLETED: '✅',
  DEADLINE_24H: '⏰',
  DEADLINE_1H: '🚨',
  COLLABORATION_INVITE: '👥',
  COLLABORATION_ACCEPTED: '🤝',
  SYSTEM: '📢',
};
