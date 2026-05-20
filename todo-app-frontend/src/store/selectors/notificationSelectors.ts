import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import type { NotificationState } from '../slices/notificationSlice';
import type { Notification } from '../../types/notification.types';

export const selectNotificationState = (
  state: RootState,
): NotificationState => state.notifications;

export const selectNotifications = (state: RootState): Notification[] =>
  state.notifications.notifications;

export const selectUnreadCount = (state: RootState): number =>
  state.notifications.unreadCount;

export const selectNotificationFetchState = (
  state: RootState,
): NotificationState['fetchState'] => state.notifications.fetchState;

export const selectNotificationMutationState = (
  state: RootState,
): NotificationState['mutationState'] => state.notifications.mutationState;

export const selectUnreadNotifications = createSelector(
  [selectNotifications],
  (notifications): Notification[] => notifications.filter((n) => !n.read),
);

export const selectNotificationFilter = (
  state: RootState,
): NotificationState['filter'] => state.notifications.filter;

export const selectNotificationPagination = (
  state: RootState,
): NotificationState['pagination'] => state.notifications.pagination;

export const selectRecentNotifications = createSelector(
  [selectNotifications],
  (notifications): Notification[] => notifications.slice(0, 5),
);
