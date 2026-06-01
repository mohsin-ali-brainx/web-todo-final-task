import { useGetTodoStatsQuery } from '../../../api';

export const TodoStats: React.FC = () => {
  const { data: stats } = useGetTodoStatsQuery();

  const items = [
    { label: 'Total', value: stats?.total ?? 0, variant: 'default' },
    { label: 'Done', value: stats?.completed ?? 0, variant: 'success' },
    { label: 'Pending', value: stats?.pending ?? 0, variant: 'warning' },
    { label: 'High', value: stats?.highPriority ?? 0, variant: 'danger' },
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
