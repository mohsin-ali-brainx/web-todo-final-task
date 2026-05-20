export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  VERIFY_EMAIL: '/verify-email',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  TODOS: '/todos',
  TODO_DETAIL: '/todos/:id',
  CATEGORIES: '/categories',
  COLLABORATION_PENDING: '/collaboration/pending',
  NOTIFICATIONS: '/notifications',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

export function todoDetailPath(id: string): string {
  return `/todos/${id}`;
}

export function isTodosPath(pathname: string): boolean {
  return pathname === ROUTES.TODOS || pathname.startsWith(`${ROUTES.TODOS}/`);
}
