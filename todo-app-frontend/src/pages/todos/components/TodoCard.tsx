import { memo } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Avatar } from '../../../components/ui/Avatar';
import { Spinner } from '../../../components/ui/Spinner';
import { formatDate, getDueDateUrgency } from '../../../utils/dateFormatter';
import type { Priority, Todo } from '../../../types/todo.types';

interface TodoCardProps {
  todo: Todo;
  isPendingDelete?: boolean;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onOpen: (todo: Todo) => void;
}

const priorityVariant: Record<Priority, 'danger' | 'warning' | 'success'> = {
  high: 'danger',
  medium: 'warning',
  low: 'success',
};

export const TodoCard = memo(function TodoCard({
  todo,
  isPendingDelete = false,
  onToggle,
  onEdit,
  onDelete,
  onOpen,
}: TodoCardProps) {
  const dueUrgency = getDueDateUrgency(todo.dueDate, todo.completed);
  const collaborators = todo.collaborators ?? [];
  const visibleCollaborators = collaborators.slice(0, 3);
  const extraCount = collaborators.length - 3;

  const handleCardClick = (event: React.MouseEvent): void => {
    const target = event.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('a')
    ) {
      return;
    }
    onOpen(todo);
  };

  return (
    <article
      className={`todo-card animate-fade-in ${isPendingDelete ? 'todo-card--pending' : ''} ${todo.completed ? 'todo-card--completed' : ''}`}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(todo);
        }
      }}
    >
      {isPendingDelete && (
        <div className="todo-card__overlay">
          <Spinner size="md" />
        </div>
      )}

      <div className="todo-card__check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
        />
      </div>

      <div className="todo-card__content">
        <div className="todo-card__header">
          <h3
            className={`todo-card__title ${todo.completed ? 'todo-card__title--done' : ''}`}
          >
            {todo.title}
          </h3>
          <Badge variant={priorityVariant[todo.priority]}>
            {todo.priority.toUpperCase()}
          </Badge>
        </div>

        {todo.description && (
          <p className="todo-card__description">{todo.description}</p>
        )}

        <div className="todo-card__meta">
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
          {todo.dueDate && (
            <span className={`todo-card__due todo-card__due--${dueUrgency}`}>
              {formatDate(todo.dueDate)}
            </span>
          )}
          {visibleCollaborators.length > 0 && (
            <div className="todo-card__avatars">
              {visibleCollaborators.map((c) => (
                <Avatar
                  key={c.id}
                  name={c.user.name}
                  size="sm"
                  className="todo-card__avatar"
                />
              ))}
              {extraCount > 0 && (
                <span className="todo-card__avatars-more">+{extraCount}</span>
              )}
            </div>
          )}
          {!collaborators.length && (todo.collaboratorsCount ?? 0) > 0 && (
            <span className="todo-card__collaborators">
              {todo.collaboratorsCount} collaborator
              {todo.collaboratorsCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      <div className="todo-card__actions">
        <button
          type="button"
          className="todo-card__action"
          onClick={() => onEdit(todo)}
          aria-label={`Edit "${todo.title}"`}
        >
          ✏️
        </button>
        <button
          type="button"
          className="todo-card__action todo-card__action--delete"
          onClick={() => onDelete(todo.id)}
          aria-label={`Delete "${todo.title}"`}
        >
          🗑️
        </button>
      </div>
    </article>
  );
});
