import { useCallback, useRef, useState } from 'react';
import { EmptyState } from '../../../components/ui/EmptyState';
import { VIRTUAL_LIST } from '../../../constants/config';
import { EMPTY_STATE_MESSAGES } from '../../../constants/ui';
import { useAppSelector } from '../../../store/hooks';
import {
  selectPendingDeletes,
  selectTodoFetchState,
  selectTodos,
} from '../../../store/selectors/todoSelectors';
import type { Todo } from '../../../types/todo.types';
import { TodoCard } from './TodoCard';
import { TodoSkeleton } from './TodoSkeleton';

interface TodoListProps {
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onOpen: (todo: Todo) => void;
  onCreateClick: () => void;
}

export const TodoList: React.FC<TodoListProps> = ({
  onToggle,
  onDelete,
  onEdit,
  onOpen,
  onCreateClick,
}) => {
  const todos = useAppSelector(selectTodos);
  const { loading } = useAppSelector(selectTodoFetchState);
  const pendingDeletes = useAppSelector(selectPendingDeletes);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState<number>(
    VIRTUAL_LIST.DEFAULT_VIEWPORT_HEIGHT,
  );

  const handleScroll = useCallback((): void => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    setScrollTop(el.scrollTop);
    setViewportHeight(el.clientHeight);
  }, []);

  if (loading && todos.length === 0) {
    return (
      <div className="todo-list">
        <TodoSkeleton />
        <TodoSkeleton />
        <TodoSkeleton />
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <EmptyState
        icon={<span>☀️</span>}
        title="Start your day!"
        description={EMPTY_STATE_MESSAGES.TODOS}
        actionLabel="+ Add todo"
        onAction={onCreateClick}
      />
    );
  }

  const useVirtual = todos.length > VIRTUAL_LIST.THRESHOLD;
  const startIndex = useVirtual
    ? Math.max(
        0,
        Math.floor(scrollTop / VIRTUAL_LIST.ITEM_HEIGHT) - VIRTUAL_LIST.VIEWPORT_BUFFER,
      )
    : 0;
  const visibleCount = useVirtual
    ? Math.ceil(viewportHeight / VIRTUAL_LIST.ITEM_HEIGHT) +
      VIRTUAL_LIST.VIEWPORT_BUFFER * 2
    : todos.length;
  const endIndex = Math.min(todos.length, startIndex + visibleCount);
  const visibleTodos = todos.slice(startIndex, endIndex);
  const totalHeight = todos.length * VIRTUAL_LIST.ITEM_HEIGHT;
  const offsetY = startIndex * VIRTUAL_LIST.ITEM_HEIGHT;

  const renderCard = (todo: Todo): React.ReactNode => (
    <TodoCard
      key={todo.id}
      todo={todo}
      isPendingDelete={pendingDeletes.includes(todo.id)}
      onToggle={onToggle}
      onDelete={onDelete}
      onEdit={onEdit}
      onOpen={onOpen}
    />
  );

  if (!useVirtual) {
    return <div className="todo-list">{todos.map(renderCard)}</div>;
  }

  return (
    <div
      ref={scrollRef}
      className="todo-list todo-list--virtual"
      onScroll={handleScroll}
    >
      <div
        className="todo-list__spacer"
        style={
          { '--spacer-height': `${totalHeight}px` } as React.CSSProperties
        }
      >
        <div
          className="todo-list__window"
          style={
            { '--offset-y': `${offsetY}px` } as React.CSSProperties
          }
        >
          {visibleTodos.map(renderCard)}
        </div>
      </div>
    </div>
  );
};
