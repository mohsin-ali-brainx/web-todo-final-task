export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP: '/auth/signup',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    VERIFY_EMAIL: '/auth/verify-email',
    RESEND_VERIFICATION: '/auth/resend-verification',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    REFRESH: '/auth/refresh',
  },
  TODOS: {
    BASE: '/todos',
    STATS: '/todos/stats',
    BY_ID: (id: string) => `/todos/${id}`,
    TOGGLE: (id: string) => `/todos/${id}/toggle`,
  },
  CATEGORIES: {
    BASE: '/categories',
    BY_ID: (id: string) => `/categories/${id}`,
  },
  COLLABORATION: {
    PENDING: '/collaboration/pending',
    INVITE: (todoId: string) => `/todos/${todoId}/collaborators/invite`,
    ACCEPT: (todoId: string) => `/todos/${todoId}/collaborators/accept`,
    DECLINE: (todoId: string) => `/todos/${todoId}/collaborators/decline`,
    REMOVE: (todoId: string, userId: string) =>
      `/todos/${todoId}/collaborators/${userId}`,
    LIST: (todoId: string) => `/todos/${todoId}/collaborators`,
  },
  NOTIFICATIONS: {
    BASE: '/notifications',
    UNREAD_COUNT: '/notifications/unread-count',
    BY_ID: (id: string) => `/notifications/${id}`,
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    READ_ALL: '/notifications/read-all',
  },
} as const;
