import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  AcceptCollaborationPayload,
  Collaborator,
  InviteCollaboratorPayload,
  PendingInvite,
} from '../../types/collaboration.types';

interface AsyncState {
  loading: boolean;
  error: string | null;
}

export interface CollaborationState {
  collaborators: Collaborator[];
  pendingInvites: PendingInvite[];
  fetchCollaboratorsState: AsyncState;
  fetchPendingState: AsyncState;
  inviteState: AsyncState;
  acceptState: AsyncState;
  removeState: AsyncState;
  declineState: AsyncState;
}

const initialAsyncState: AsyncState = { loading: false, error: null };

const initialState: CollaborationState = {
  collaborators: [],
  pendingInvites: [],
  fetchCollaboratorsState: { ...initialAsyncState },
  fetchPendingState: { ...initialAsyncState },
  inviteState: { ...initialAsyncState },
  acceptState: { ...initialAsyncState },
  removeState: { ...initialAsyncState },
  declineState: { ...initialAsyncState },
};

const collaborationSlice = createSlice({
  name: 'collaboration',
  initialState,
  reducers: {
    fetchCollaboratorsRequest: (_state, _action: PayloadAction<string>) => {},
    fetchPendingInvitesRequest: () => {},
    inviteCollaboratorRequest: (
      _state,
      _action: PayloadAction<{ todoId: string; payload: InviteCollaboratorPayload }>,
    ) => {},
    acceptInviteRequest: (
      _state,
      _action: PayloadAction<{ todoId: string; payload: AcceptCollaborationPayload }>,
    ) => {},
    removeCollaboratorRequest: (
      _state,
      _action: PayloadAction<{ todoId: string; userId: string }>,
    ) => {},
    declineInviteRequest: (_state, _action: PayloadAction<string>) => {},
    clearCollaborators: (state) => {
      state.collaborators = [];
    },

    setCollaborators: (state, action: PayloadAction<Collaborator[]>) => {
      state.collaborators = action.payload;
      state.fetchCollaboratorsState.loading = false;
      state.fetchCollaboratorsState.error = null;
    },
    setFetchCollaboratorsLoading: (state, action: PayloadAction<boolean>) => {
      state.fetchCollaboratorsState.loading = action.payload;
      if (action.payload) {
        state.fetchCollaboratorsState.error = null;
      }
    },
    setFetchCollaboratorsError: (state, action: PayloadAction<string>) => {
      state.fetchCollaboratorsState.loading = false;
      state.fetchCollaboratorsState.error = action.payload;
    },
    setPendingInvites: (state, action: PayloadAction<PendingInvite[]>) => {
      state.pendingInvites = action.payload;
      state.fetchPendingState.loading = false;
      state.fetchPendingState.error = null;
    },
    setFetchPendingLoading: (state, action: PayloadAction<boolean>) => {
      state.fetchPendingState.loading = action.payload;
      if (action.payload) {
        state.fetchPendingState.error = null;
      }
    },
    setFetchPendingError: (state, action: PayloadAction<string>) => {
      state.fetchPendingState.loading = false;
      state.fetchPendingState.error = action.payload;
    },
    setInviteLoading: (state, action: PayloadAction<boolean>) => {
      state.inviteState.loading = action.payload;
      if (action.payload) {
        state.inviteState.error = null;
      }
    },
    setInviteError: (state, action: PayloadAction<string>) => {
      state.inviteState.loading = false;
      state.inviteState.error = action.payload;
    },
    setAcceptLoading: (state, action: PayloadAction<boolean>) => {
      state.acceptState.loading = action.payload;
      if (action.payload) {
        state.acceptState.error = null;
      }
    },
    setAcceptError: (state, action: PayloadAction<string>) => {
      state.acceptState.loading = false;
      state.acceptState.error = action.payload;
    },
    setRemoveLoading: (state, action: PayloadAction<boolean>) => {
      state.removeState.loading = action.payload;
      if (action.payload) {
        state.removeState.error = null;
      }
    },
    setRemoveError: (state, action: PayloadAction<string>) => {
      state.removeState.loading = false;
      state.removeState.error = action.payload;
    },
    setDeclineLoading: (state, action: PayloadAction<boolean>) => {
      state.declineState.loading = action.payload;
      if (action.payload) {
        state.declineState.error = null;
      }
    },
    setDeclineError: (state, action: PayloadAction<string>) => {
      state.declineState.loading = false;
      state.declineState.error = action.payload;
    },
    addCollaborator: (state, action: PayloadAction<Collaborator>) => {
      state.collaborators.push(action.payload);
      state.inviteState.loading = false;
      state.inviteState.error = null;
    },
    removeCollaboratorFromList: (
      state,
      action: PayloadAction<{ userId: string }>,
    ) => {
      state.collaborators = state.collaborators.filter(
        (c) => c.userId !== action.payload.userId,
      );
      state.removeState.loading = false;
      state.removeState.error = null;
    },
    removePendingInvite: (state, action: PayloadAction<string>) => {
      state.pendingInvites = state.pendingInvites.filter(
        (i) => i.todoId !== action.payload,
      );
      state.acceptState.loading = false;
      state.declineState.loading = false;
    },
    applySocketInvite: (
      state,
      action: PayloadAction<PendingInvite>,
    ) => {
      const exists = state.pendingInvites.some(
        (i) => i.todoId === action.payload.todoId,
      );
      if (!exists) {
        state.pendingInvites.push(action.payload);
      }
    },
  },
});

export const collaborationActions = collaborationSlice.actions;
export default collaborationSlice.reducer;
