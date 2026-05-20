import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from './axiosBaseQuery';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery,
  tagTypes: [
    'User',
    'Todo',
    'TodoStats',
    'Category',
    'Collaborator',
    'PendingInvite',
    'Notification',
    'UnreadCount',
  ],
  endpoints: () => ({}),
});
