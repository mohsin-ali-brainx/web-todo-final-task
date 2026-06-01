import {
  useGetCollaboratorsQuery,
  useRemoveCollaboratorMutation,
} from '../../../api';
import { CONFIRM_MESSAGES, EMPTY_STATE_MESSAGES } from '../../../constants/ui';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { extractErrorMessage } from '../../../utils/errorHandler';

interface CollaboratorListProps {
  todoId: string;
  isOwner: boolean;
}

export const CollaboratorList: React.FC<CollaboratorListProps> = ({
  todoId,
  isOwner,
}) => {
  const { data: collaborators = [], error } = useGetCollaboratorsQuery(todoId);
  const [removeCollaborator, removeState] = useRemoveCollaboratorMutation();

  const handleRemove = (userId: string): void => {
    if (window.confirm(CONFIRM_MESSAGES.REMOVE_COLLABORATOR)) {
      void removeCollaborator({ todoId, userId });
    }
  };

  const errorMessage = error ? extractErrorMessage(error) : null;

  if (collaborators.length === 0 && !errorMessage) {
    return (
      <EmptyState
        icon={<span>👥</span>}
        title="No collaborators yet"
        description={EMPTY_STATE_MESSAGES.COLLABORATORS}
      />
    );
  }

  return (
    <>
      {errorMessage && (
        <p className="collaborator-list__error" role="alert">
          {errorMessage}
        </p>
      )}
      {removeState.error && (
        <p className="collaborator-list__error" role="alert">
          {extractErrorMessage(removeState.error)}
        </p>
      )}
      <ul className="collaborator-list">
        {collaborators.map((collaborator) => (
          <li key={collaborator.id} className="collaborator-list__item">
            <Avatar name={collaborator.user.name} size="sm" />
            <div className="collaborator-list__info">
              <span className="collaborator-list__name">{collaborator.user.name}</span>
              <span className="collaborator-list__email">{collaborator.user.email}</span>
            </div>
            <Badge variant="default">{collaborator.role}</Badge>
            {!collaborator.acceptedAt ? (
              <Badge variant="warning">Pending</Badge>
            ) : (
              <Badge variant="success">Active</Badge>
            )}
            {isOwner && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemove(collaborator.userId)}
                loading={removeState.isLoading}
              >
                Remove
              </Button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
};
