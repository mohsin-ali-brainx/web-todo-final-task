import type { RootState } from '../index';
import type { CollaborationState } from '../slices/collaborationSlice';
import type { Collaborator, PendingInvite } from '../../types/collaboration.types';

export const selectCollaborationState = (
  state: RootState,
): CollaborationState => state.collaboration;

export const selectCollaborators = (state: RootState): Collaborator[] =>
  state.collaboration.collaborators;

export const selectPendingInvites = (state: RootState): PendingInvite[] =>
  state.collaboration.pendingInvites;

export const selectInviteState = (
  state: RootState,
): CollaborationState['inviteState'] => state.collaboration.inviteState;

export const selectFetchPendingState = (
  state: RootState,
): CollaborationState['fetchPendingState'] =>
  state.collaboration.fetchPendingState;

export const selectAcceptState = (
  state: RootState,
): CollaborationState['acceptState'] => state.collaboration.acceptState;

export const selectPendingInvitesCount = (state: RootState): number =>
  state.collaboration.pendingInvites.length;
