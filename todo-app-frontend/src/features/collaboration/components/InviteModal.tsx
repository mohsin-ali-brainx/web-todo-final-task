import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  selectCollaborators,
  selectInviteState,
} from '../../../store/selectors/collaborationSelectors';
import { collaborationActions } from '../../../store/slices/collaborationSlice';
import { COLLABORATOR_ROLES, SUCCESS_MESSAGES } from '../../../constants/ui';

const inviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(COLLABORATOR_ROLES),
});

type InviteFormData = z.infer<typeof inviteSchema>;

interface InviteModalProps {
  todoId: string;
  isOpen: boolean;
  onClose: () => void;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  todoId,
  isOpen,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector(selectInviteState);
  const collaborators = useAppSelector(selectCollaborators);
  const [success, setSuccess] = useState('');
  const wasLoading = useRef(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'viewer', email: '' },
  });

  useEffect(() => {
    if (!isOpen) {
      reset();
      setSuccess('');
      wasLoading.current = false;
    }
  }, [isOpen, reset]);

  useEffect(() => {
    if (wasLoading.current && !loading && !error) {
      setSuccess(SUCCESS_MESSAGES.INVITE_SENT);
      reset({ role: 'viewer', email: '' });
    }
    wasLoading.current = loading;
  }, [loading, error, reset]);

  const onSubmit = (data: InviteFormData): void => {
    setSuccess('');
    dispatch(
      collaborationActions.inviteCollaboratorRequest({
        todoId,
        payload: {
          email: data.email,
          role: data.role,
        },
      }),
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite collaborator" size="sm">
      {error && <div className="todo-form__error">{error}</div>}
      {success && <div className="todo-form__success">{success}</div>}

      <form className="invite-form" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email address"
          type="email"
          error={errors.email?.message}
          disabled={loading}
          {...register('email')}
        />

        <div className="input-group">
          <span className="input-group__label">Role</span>
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <div className="invite-form__role-toggle" role="group">
                <button
                  type="button"
                  className={`invite-form__role-btn ${field.value === 'viewer' ? 'invite-form__role-btn--active' : ''}`}
                  onClick={() => field.onChange('viewer')}
                  disabled={loading}
                >
                  Viewer
                </button>
                <button
                  type="button"
                  className={`invite-form__role-btn ${field.value === 'editor' ? 'invite-form__role-btn--active' : ''}`}
                  onClick={() => field.onChange('editor')}
                  disabled={loading}
                >
                  Editor
                </button>
              </div>
            )}
          />
        </div>

        <div className="todo-form__actions">
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Send invite
          </Button>
        </div>
      </form>

      {collaborators.length > 0 && (
        <div className="invite-form__existing">
          <h4>Current collaborators</h4>
          <ul className="invite-form__list">
            {collaborators.map((c) => (
              <li key={c.id} className="invite-form__list-item">
                <Avatar name={c.user.name} size="sm" />
                <div>
                  <span>{c.user.name}</span>
                  <span className="invite-form__email">{c.user.email}</span>
                </div>
                <Badge variant="default">{c.role}</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
};
