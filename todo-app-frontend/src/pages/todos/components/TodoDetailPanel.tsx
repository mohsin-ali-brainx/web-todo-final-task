import { useEffect, useState } from 'react';
import { useToggleTodoMutation, useUpdateTodoMutation } from '../../../api';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { CONFIRM_MESSAGES } from '../../../constants/ui';
import { CollaboratorList } from '../../collaboration/components/CollaboratorList';
import { InviteModal } from '../../collaboration/components/InviteModal';
import { formatDateTime, getDueDateUrgency } from '../../../utils/dateFormatter';
import { useAppSelector } from '../../../store/hooks';
import { selectUser } from '../../../store/selectors/authSelectors';
import { selectCloseModalsNonce } from '../../../store/selectors/uiSelectors';
import { extractErrorMessage } from '../../../utils/errorHandler';
import type { Todo } from '../../../types/todo.types';
import { TodoForm } from './TodoForm';
import type { CreateTodoPayload, UpdateTodoPayload } from '../../../types/todo.types';

interface TodoDetailPanelProps {
  todo: Todo;
  onClose: () => void;
  onDelete: (id: string) => void;
  updateLoading?: boolean;
}

export const TodoDetailPanel: React.FC<TodoDetailPanelProps> = ({
  todo,
  onClose,
  onDelete,
  updateLoading = false,
}) => {
  const currentUser = useAppSelector(selectUser);
  const closeModalsNonce = useAppSelector(selectCloseModalsNonce);
  const [showInvite, setShowInvite] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [toggleTodo] = useToggleTodoMutation();
  const [updateTodo, updateState] = useUpdateTodoMutation();

  useEffect(() => {
    setShowInvite(false);
    setShowEditModal(false);
  }, [closeModalsNonce]);

  const isOwner = currentUser?.id === todo.userId;
  const dueUrgency = getDueDateUrgency(todo.dueDate, todo.completed);
  const saving = updateLoading || updateState.isLoading;

  const handleToggle = (): void => {
    void toggleTodo(todo.id);
  };

  const handleEdit = (payload: CreateTodoPayload): void => {
    const updatePayload: UpdateTodoPayload = {
      title: payload.title,
      description: payload.description,
      priority: payload.priority,
      categoryId: payload.categoryId ?? null,
      dueDate: payload.dueDate ?? null,
    };
    void updateTodo({ id: todo.id, payload: updatePayload });
    setShowEditModal(false);
  };

  const handleDelete = (): void => {
    if (window.confirm(CONFIRM_MESSAGES.DELETE_TODO)) {
      onDelete(todo.id);
      onClose();
    }
  };

  return (
    <div className="todo-detail-panel">
      <header className="todo-detail-panel__top">
        <button
          type="button"
          className="todo-detail-panel__close"
          onClick={onClose}
          aria-label="Close panel"
        >
          ×
        </button>
      </header>

      <div className="todo-detail-panel__header">
        <div className="todo-detail-panel__status">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={handleToggle}
            aria-label="Toggle completion"
          />
          <Badge
            variant={
              todo.priority === 'high'
                ? 'danger'
                : todo.priority === 'medium'
                  ? 'warning'
                  : 'success'
            }
          >
            {todo.priority.toUpperCase()}
          </Badge>
          {todo.category && (
            <span className="todo-card__category">
              <span
                className="todo-card__category-dot"
                style={
                  {
                    '--category-color': todo.category.color,
                  } as React.CSSProperties
                }
              />
              {todo.category.name}
            </span>
          )}
        </div>
      </div>

      <h1
        className={`todo-detail-panel__title ${todo.completed ? 'todo-detail-panel__title--done' : ''}`}
      >
        {todo.title}
      </h1>

      {todo.description ? (
        <p className="todo-detail-panel__description">{todo.description}</p>
      ) : (
        <p className="todo-detail-panel__description todo-detail-panel__description--empty">
          No description
        </p>
      )}

      <div className="todo-detail-panel__meta">
        {todo.dueDate && (
          <div className={`todo-detail-panel__meta-item todo-card__due--${dueUrgency}`}>
            <strong>Due</strong>
            <span>{formatDateTime(todo.dueDate)}</span>
          </div>
        )}
        {todo.category && (
          <div className="todo-detail-panel__meta-item">
            <strong>Category</strong>
            <span>{todo.category.name}</span>
          </div>
        )}
        <div className="todo-detail-panel__meta-item">
          <strong>Priority</strong>
          <span>{todo.priority}</span>
        </div>
      </div>

      <section className="todo-detail-panel__collaborators">
        <div className="todo-detail-panel__section-header">
          <h3>Collaborators</h3>
          <Button variant="secondary" size="sm" onClick={() => setShowInvite(true)}>
            Invite Collaborator
          </Button>
        </div>
        <CollaboratorList todoId={todo.id} isOwner={isOwner} />
      </section>

      <section className="todo-detail-panel__timeline">
        <h3>Activity</h3>
        <ul className="todo-detail-panel__timeline-list">
          <li>
            <span className="todo-detail-panel__timeline-label">Created</span>
            <span>{formatDateTime(todo.createdAt)}</span>
          </li>
          <li>
            <span className="todo-detail-panel__timeline-label">Updated</span>
            <span>{formatDateTime(todo.updatedAt)}</span>
          </li>
        </ul>
      </section>

      <div className="todo-detail-panel__footer">
        <Button variant="secondary" onClick={() => setShowEditModal(true)}>
          Edit
        </Button>
        {isOwner && (
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        )}
      </div>

      <InviteModal
        todoId={todo.id}
        isOpen={showInvite}
        onClose={() => setShowInvite(false)}
      />

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit todo"
        size="md"
      >
        <TodoForm
          initialValues={todo}
          onSubmit={handleEdit}
          onCancel={() => setShowEditModal(false)}
          submitLabel="Save Changes"
          isEdit
          loading={updateState.isLoading}
          error={
            updateState.error ? extractErrorMessage(updateState.error) : null
          }
        />
      </Modal>

      {saving && (
        <div className="todo-detail-panel__overlay">
          <span className="spinner spinner--md" />
        </div>
      )}
    </div>
  );
};
