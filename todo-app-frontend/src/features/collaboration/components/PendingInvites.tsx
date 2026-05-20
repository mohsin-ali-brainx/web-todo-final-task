import { useEffect } from 'react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Badge } from '../../../components/ui/Badge';
import { Spinner } from '../../../components/ui/Spinner';
import { formatRelative } from '../../../utils/dateFormatter';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { EMPTY_STATE_MESSAGES } from '../../../constants/ui';
import {
  selectFetchPendingState,
  selectPendingInvites,
} from '../../../store/selectors/collaborationSelectors';
import { collaborationActions } from '../../../store/slices/collaborationSlice';

export const PendingInvites: React.FC = () => {
  const dispatch = useAppDispatch();
  const invites = useAppSelector(selectPendingInvites);
  const { loading } = useAppSelector(selectFetchPendingState);

  useEffect(() => {
    dispatch(collaborationActions.fetchPendingInvitesRequest());
  }, [dispatch]);

  const handleAccept = (todoId: string): void => {
    dispatch(
      collaborationActions.acceptInviteRequest({
        todoId,
        payload: { todoId },
      }),
    );
  };

  const handleDecline = (todoId: string): void => {
    dispatch(collaborationActions.declineInviteRequest(todoId));
  };

  if (loading && invites.length === 0) {
    return (
      <div className="pending-invites__loading">
        <Spinner size="lg" />
      </div>
    );
  }

  if (invites.length === 0) {
    return (
      <EmptyState
        icon={<span>👥</span>}
        title={EMPTY_STATE_MESSAGES.PENDING_INVITES}
        description="When someone invites you to collaborate, invitations will appear here"
      />
    );
  }

  return (
    <div className="pending-invites">
      <h1 className="pending-invites__title">Pending Invitations</h1>
      <ul className="pending-invites__list">
        {invites.map((invite) => (
          <li key={invite.id} className="pending-invites__item">
            <div className="pending-invites__info">
              <h3 className="pending-invites__todo">{invite.todoTitle}</h3>
              <p className="pending-invites__owner">
                Invited by {invite.ownerName}
              </p>
              <div className="pending-invites__meta">
                <Badge variant="default">{invite.role}</Badge>
                <span>{formatRelative(invite.invitedAt)}</span>
              </div>
            </div>
            <div className="pending-invites__actions">
              <Button onClick={() => handleAccept(invite.todoId)}>Accept</Button>
              <Button
                variant="secondary"
                onClick={() => handleDecline(invite.todoId)}
              >
                Decline
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
