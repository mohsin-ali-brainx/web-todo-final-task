export const SOCKET_NAMESPACE = '/ws';

export const SOCKET_ROOMS = {
  USER: (userId: string) => `user:${userId}`,
} as const;

export const SOCKET_EVENTS = {
  TODO_CREATED: 'todo:created',
  TODO_UPDATED: 'todo:updated',
  TODO_DELETED: 'todo:deleted',
  TODO_TOGGLE: 'todo:toggle',
  NOTIFICATION_NEW: 'notification:new',
  COLLABORATION_INVITE: 'collaboration:invite',
  COLLABORATION_ACCEPTED: 'collaboration:accepted',
  COLLABORATION_REMOVED: 'collaboration:removed',
  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',
  PONG: 'pong',
  PING: 'ping',
  JOIN_ROOM: 'todo:join',
} as const;
