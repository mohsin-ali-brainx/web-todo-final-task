import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import { SOCKET_URL, TIMING } from '../constants/config';
import { SOCKET_EVENTS } from '../constants/ui';
import {
  applySocketNotification,
  applySocketPendingInvite,
  applySocketTodoCreated,
  applySocketTodoDeleted,
  applySocketTodoToggle,
  applySocketTodoUpdated,
} from '../api/socketCache';
import { store } from '../store';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectIsAuthenticated } from '../store/selectors/authSelectors';
import { uiActions } from '../store/slices/uiSlice';
import { getAccessToken } from '../utils/tokenStorage';
import type { Todo } from '../types/todo.types';
import type { Notification } from '../types/notification.types';
import type { PendingInvite } from '../types/collaboration.types';

export function useSocket(): void {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const accessToken = getAccessToken();

    if (!isAuthenticated || !accessToken) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const socket = io(SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: TIMING.SOCKET_RECONNECT_DELAY,
      reconnectionAttempts: TIMING.SOCKET_MAX_RETRIES,
    });

    socketRef.current = socket;

    socket.on(SOCKET_EVENTS.TODO_CREATED, (todo: Todo) => {
      applySocketTodoCreated(dispatch, () => store.getState(), todo);
    });

    socket.on(SOCKET_EVENTS.TODO_UPDATED, (todo: Todo) => {
      applySocketTodoUpdated(dispatch, () => store.getState(), todo);
    });

    socket.on(SOCKET_EVENTS.TODO_DELETED, (payload: { id: string }) => {
      applySocketTodoDeleted(dispatch, () => store.getState(), payload.id);
    });

    socket.on(SOCKET_EVENTS.TODO_TOGGLE, (payload: { id: string; completed: boolean }) => {
      applySocketTodoToggle(dispatch, () => store.getState(), payload);
    });

    socket.on(SOCKET_EVENTS.NOTIFICATION_NEW, (notification: Notification) => {
      applySocketNotification(dispatch, () => store.getState(), notification);
      dispatch(
        uiActions.showToast({
          title: notification.title,
          message: notification.message,
          type: 'info',
        }),
      );
    });

    socket.on(
      SOCKET_EVENTS.COLLABORATION_INVITE,
      (payload: {
        todoId: string;
        todoTitle: string;
        inviterName: string;
      }) => {
        const invite: PendingInvite = {
          id: payload.todoId,
          todoId: payload.todoId,
          todoTitle: payload.todoTitle,
          ownerName: payload.inviterName,
          role: 'viewer',
          invitedAt: new Date().toISOString(),
        };
        applySocketPendingInvite(dispatch, invite);
        dispatch(
          uiActions.showToast({
            message: `${payload.inviterName} invited you to collaborate on "${payload.todoTitle}"`,
            type: 'info',
          }),
        );
      },
    );

    socket.on(
      SOCKET_EVENTS.COLLABORATION_ACCEPTED,
      (payload: {
        collaboratorName: string;
        todoTitle: string;
      }) => {
        dispatch(
          uiActions.showToast({
            message: `${payload.collaboratorName} accepted your invite to ${payload.todoTitle}`,
            type: 'success',
          }),
        );
      },
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, dispatch]);
}
