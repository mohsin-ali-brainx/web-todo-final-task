import { API_ENDPOINTS } from '../constants/api';
import type {
  AcceptCollaborationPayload,
  Collaborator,
  InviteCollaboratorPayload,
  PendingInvite,
} from '../types/collaboration.types';
import { baseApi } from './baseApi';

export const collaborationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getPendingInvites: build.query<PendingInvite[], void>({
      query: () => ({ url: API_ENDPOINTS.COLLABORATION.PENDING }),
      providesTags: ['PendingInvite'],
    }),
    getCollaborators: build.query<Collaborator[], string>({
      query: (todoId) => ({ url: API_ENDPOINTS.COLLABORATION.LIST(todoId) }),
      providesTags: (_result, _error, todoId) => [
        { type: 'Collaborator', id: todoId },
      ],
    }),
    inviteCollaborator: build.mutation<
      Collaborator,
      { todoId: string; payload: InviteCollaboratorPayload }
    >({
      query: ({ todoId, payload }) => ({
        url: API_ENDPOINTS.COLLABORATION.INVITE(todoId),
        method: 'POST',
        data: payload,
      }),
      invalidatesTags: (_result, _error, { todoId }) => [
        { type: 'Collaborator', id: todoId },
      ],
    }),
    acceptCollaboration: build.mutation<
      Collaborator,
      { todoId: string; payload: AcceptCollaborationPayload }
    >({
      query: ({ todoId, payload }) => ({
        url: API_ENDPOINTS.COLLABORATION.ACCEPT(todoId),
        method: 'POST',
        data: payload,
      }),
      invalidatesTags: ['PendingInvite'],
    }),
    declineCollaboration: build.mutation<{ todoId: string }, string>({
      query: (todoId) => ({
        url: API_ENDPOINTS.COLLABORATION.DECLINE(todoId),
        method: 'POST',
      }),
      invalidatesTags: ['PendingInvite'],
    }),
    removeCollaborator: build.mutation<
      { todoId: string; userId: string },
      { todoId: string; userId: string }
    >({
      query: ({ todoId, userId }) => ({
        url: API_ENDPOINTS.COLLABORATION.REMOVE(todoId, userId),
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { todoId }) => [
        { type: 'Collaborator', id: todoId },
      ],
    }),
  }),
});

export const {
  useGetPendingInvitesQuery,
  useLazyGetPendingInvitesQuery,
  useGetCollaboratorsQuery,
  useLazyGetCollaboratorsQuery,
  useInviteCollaboratorMutation,
  useAcceptCollaborationMutation,
  useDeclineCollaborationMutation,
  useRemoveCollaboratorMutation,
} = collaborationApi;
