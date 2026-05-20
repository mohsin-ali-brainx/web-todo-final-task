import { useAppSelector } from '../../../store/hooks';
import { selectTodoStats } from '../../../store/selectors/todoSelectors';

export const TodoStats: React.FC = () => {
  const stats = useAppSelector(selectTodoStats);

  const items = [
    { label: 'Total', value: stats.total, variant: 'default' },
    { label: 'Done', value: stats.completed, variant: 'success' },
    { label: 'Pending', value: stats.pending, variant: 'warning' },
    { label: 'High', value: stats.highPriority, variant: 'danger' },
  ];

  return (
    <div className="todo-stats">
      {items.map((stat) => (
        <div
          key={stat.label}
          className={`todo-stats__item todo-stats__item--${stat.variant}`}
        >
          <span className="todo-stats__value">{stat.value}</span>
          <span className="todo-stats__label">{stat.label}</span>
        </div>
      ))}
    </div>
  );
};
