import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PaginatedData } from '../../types/api.types';
import type {
  Notification,
  NotificationFilter,
} from '../../types/notification.types';

interface AsyncState {
  loading: boolean;
  error: string | null;
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  filter: NotificationFilter;
  pagination: { page: number; totalPages: number; total: number };
  fetchState: AsyncState;
  mutationState: AsyncState;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  filter: 'all',
  pagination: { page: 1, totalPages: 1, total: 0 },
  fetchState: { loading: false, error: null },
  mutationState: { loading: false, error: null },
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    fetchNotificationsRequest: (
      _state,
      _action: PayloadAction<{ page?: number } | undefined>,
    ) => {},
    setNotificationFilter: (
      state,
      action: PayloadAction<NotificationFilter>,
    ) => {
      state.filter = action.payload;
      state.pagination.page = 1;
    },
    setNotificationPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
    fetchUnreadCountRequest: () => {},
    markNotificationReadRequest: (_state, _action: PayloadAction<string>) => {},
    markAllNotificationsReadRequest: () => {},
    deleteNotificationRequest: (_state, _action: PayloadAction<string>) => {},

    setFetchLoading: (state, action: PayloadAction<boolean>) => {
      state.fetchState.loading = action.payload;
      if (action.payload) {
        state.fetchState.error = null;
      }
    },
    setFetchError: (state, action: PayloadAction<string>) => {
      state.fetchState.loading = false;
      state.fetchState.error = action.payload;
    },
    setMutationError: (state, action: PayloadAction<string>) => {
      state.mutationState.loading = false;
      state.mutationState.error = action.payload;
    },
    clearMutationError: (state) => {
      state.mutationState.error = null;
    },
    setNotifications: (
      state,
      action: PayloadAction<PaginatedData<Notification>>,
    ) => {
      state.notifications = action.payload.data;
      state.pagination = {
        page: action.payload.page,
        totalPages: action.payload.totalPages,
        total: action.payload.total,
      };
      state.fetchState.loading = false;
      state.fetchState.error = null;
    },
    appendNotifications: (
      state,
      action: PayloadAction<PaginatedData<Notification>>,
    ) => {
      state.notifications = [
        ...state.notifications,
        ...action.payload.data,
      ];
      state.pagination = {
        page: action.payload.page,
        totalPages: action.payload.totalPages,
        total: action.payload.total,
      };
      state.fetchState.loading = false;
      state.fetchState.error = null;
    },
    setUnreadCount: (state, action: PayloadAction<number>) => {
      state.unreadCount = action.payload;
    },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(
        (n) => n.id === action.payload,
      );
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllRead: (state) => {
      state.notifications.forEach((n) => {
        n.read = true;
      });
      state.unreadCount = 0;
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(
        (n) => n.id === action.payload,
      );
      if (notification && !notification.read) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
      state.notifications = state.notifications.filter(
        (n) => n.id !== action.payload,
      );
    },
    addNotification: (state, action: PayloadAction<Notification>) => {
      const exists = state.notifications.some(
        (n) => n.id === action.payload.id,
      );
      if (!exists) {
        state.notifications.unshift(action.payload);
        if (!action.payload.read) {
          state.unreadCount += 1;
        }
      }
    },
  },
});

export const notificationActions = notificationSlice.actions;
export default notificationSlice.reducer;
