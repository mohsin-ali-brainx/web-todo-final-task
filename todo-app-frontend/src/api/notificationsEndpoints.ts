import { API_ENDPOINTS } from '../constants/api';
import type { PaginatedData, UnreadCountResponse } from '../types/api.types';
import type {
  Notification,
  NotificationQueryParams,
} from '../types/notification.types';
import { baseApi } from './baseApi';

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getNotifications: build.query<
      PaginatedData<Notification>,
      NotificationQueryParams
    >({
      query: (params) => ({
        url: API_ENDPOINTS.NOTIFICATIONS.BASE,
        params,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: 'Notification' as const,
                id,
              })),
              { type: 'Notification', id: 'LIST' },
            ]
          : [{ type: 'Notification', id: 'LIST' }],
    }),
    getUnreadCount: build.query<UnreadCountResponse, void>({
      query: () => ({ url: API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT }),
      providesTags: ['UnreadCount'],
    }),
    markNotificationRead: build.mutation<Notification, string>({
      query: (id) => ({
        url: API_ENDPOINTS.NOTIFICATIONS.MARK_READ(id),
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Notification', id },
        { type: 'Notification', id: 'LIST' },
        'UnreadCount',
      ],
    }),
    markAllNotificationsRead: build.mutation<{ updated: number }, void>({
      query: () => ({
        url: API_ENDPOINTS.NOTIFICATIONS.READ_ALL,
        method: 'PATCH',
      }),
      invalidatesTags: [{ type: 'Notification', id: 'LIST' }, 'UnreadCount'],
    }),
    deleteNotification: build.mutation<{ id: string }, string>({
      query: (id) => ({
        url: API_ENDPOINTS.NOTIFICATIONS.BY_ID(id),
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Notification', id },
        { type: 'Notification', id: 'LIST' },
        'UnreadCount',
      ],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useGetUnreadCountQuery,
  useLazyGetUnreadCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationMutation,
} = notificationsApi;
