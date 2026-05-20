import { Link } from 'react-router-dom';
import { ROUTES } from '../../../constants/routes';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectCategories } from '../../../store/selectors/categorySelectors';
import { selectTodoFilters } from '../../../store/selectors/todoSelectors';
import { todoActions } from '../../../store/slices/todoSlice';
import type { TodoPriorityFilter } from '../../../types/todo.types';

const priorityOptions: { value: TodoPriorityFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export const TodoSidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(selectCategories);
  const filters = useAppSelector(selectTodoFilters);

  const setCategory = (categoryId: string): void => {
    dispatch(todoActions.setFilters({ category: categoryId }));
    dispatch(todoActions.setPage(1));
  };

  const setPriority = (priority: TodoPriorityFilter): void => {
    dispatch(todoActions.setFilters({ priority }));
    dispatch(todoActions.setPage(1));
  };

  return (
    <aside className="todo-sidebar">
      <section className="todo-sidebar__section">
        <div className="todo-sidebar__heading-row">
          <h2 className="todo-sidebar__heading">Categories</h2>
          <Link to={ROUTES.CATEGORIES} className="todo-sidebar__manage">
            Manage
          </Link>
        </div>
        <ul className="todo-sidebar__list">
          <li>
            <button
              type="button"
              className={`todo-sidebar__item ${filters.category === 'all' ? 'todo-sidebar__item--active' : ''}`}
              onClick={() => setCategory('all')}
            >
              All categories
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                className={`todo-sidebar__item ${filters.category === cat.id ? 'todo-sidebar__item--active' : ''}`}
                onClick={() => setCategory(cat.id)}
              >
                <span
                  className="todo-sidebar__dot"
                  style={
                    { '--category-color': cat.color } as React.CSSProperties
                  }
                />
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="todo-sidebar__section">
        <h2 className="todo-sidebar__heading">Priority</h2>
        <ul className="todo-sidebar__list">
          {priorityOptions.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                className={`todo-sidebar__item ${filters.priority === opt.value ? 'todo-sidebar__item--active' : ''}`}
                onClick={() => setPriority(opt.value)}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
};
