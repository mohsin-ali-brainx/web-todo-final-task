import {
  useAcceptCollaborationMutation,
  useDeclineCollaborationMutation,
  useGetPendingInvitesQuery,
} from '../../api';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatRelative } from '../../utils/dateFormatter';
import { EMPTY_STATE_MESSAGES } from '../../constants/ui';
import { extractErrorMessage } from '../../utils/errorHandler';

export const PendingInvites: React.FC = () => {
  const {
    data: invites = [],
    isLoading,
    isFetching,
    error,
  } = useGetPendingInvitesQuery();
  const [acceptInvite, acceptState] = useAcceptCollaborationMutation();
  const [declineInvite, declineState] = useDeclineCollaborationMutation();

  const loading = (isLoading || isFetching) && invites.length === 0;
  const mutationError =
    acceptState.error ?? declineState.error
      ? extractErrorMessage(acceptState.error ?? declineState.error)
      : null;

  const handleAccept = (todoId: string): void => {
    void acceptInvite({ todoId, payload: { todoId } });
  };

  const handleDecline = (todoId: string): void => {
    void declineInvite(todoId);
  };

  if (loading) {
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
      {mutationError && (
        <p className="pending-invites__error" role="alert">
          {mutationError}
        </p>
      )}
      {error && (
        <p className="pending-invites__error" role="alert">
          {extractErrorMessage(error)}
        </p>
      )}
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
              <Button
                onClick={() => handleAccept(invite.todoId)}
                loading={acceptState.isLoading}
              >
                Accept
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleDecline(invite.todoId)}
                loading={declineState.isLoading}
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
