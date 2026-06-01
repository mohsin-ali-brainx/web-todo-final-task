export const TodoSkeleton: React.FC = () => (
  <div className="todo-skeleton" aria-hidden="true">
    <div className="todo-skeleton__check" />
    <div className="todo-skeleton__body">
      <div className="todo-skeleton__line todo-skeleton__line--title" />
      <div className="todo-skeleton__line todo-skeleton__line--short" />
      <div className="todo-skeleton__line todo-skeleton__line--meta" />
    </div>
  </div>
);
