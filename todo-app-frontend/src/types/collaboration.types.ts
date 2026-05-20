export type CollaboratorRole = 'viewer' | 'editor';

export interface CollaboratorUser {
  id: string;
  name: string;
  email: string;
}

export interface Collaborator {
  id: string;
  todoId: string;
  userId: string;
  role: CollaboratorRole;
  invitedAt: string;
  acceptedAt: string | null;
  user: CollaboratorUser;
}

export interface PendingInvite {
  id: string;
  todoId: string;
  todoTitle: string;
  ownerName: string;
  role: CollaboratorRole;
  invitedAt: string;
}

export interface InviteCollaboratorPayload {
  email?: string;
  username?: string;
  role: CollaboratorRole;
}

export interface AcceptCollaborationPayload {
  todoId: string;
}
