import { useGetCategoriesQuery } from '../../../api';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectTodoFilters } from '../../../store/selectors/uiSelectors';
import { uiActions } from '../../../store/slices/uiSlice';
import type { TodoPriorityFilter } from '../../../types/todo.types';

export const TodoSidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectTodoFilters);
  const { data: categories = [] } = useGetCategoriesQuery();

  const handleCategoryClick = (categoryId: string): void => {
    dispatch(uiActions.setTodoFilters({ category: categoryId }));
  };

  const handlePriorityClick = (priority: TodoPriorityFilter): void => {
    dispatch(uiActions.setTodoFilters({ priority }));
  };

  return (
    <aside className="todo-sidebar">
      <section className="todo-sidebar__section">
        <h3 className="todo-sidebar__heading">Categories</h3>
        <ul className="todo-sidebar__list">
          <li>
            <button
              type="button"
              className={`todo-sidebar__item ${filters.category === 'all' ? 'todo-sidebar__item--active' : ''}`}
              onClick={() => handleCategoryClick('all')}
            >
              All
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                className={`todo-sidebar__item ${filters.category === cat.id ? 'todo-sidebar__item--active' : ''}`}
                onClick={() => handleCategoryClick(cat.id)}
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
        <h3 className="todo-sidebar__heading">Priority</h3>
        <ul className="todo-sidebar__list">
          {(['all', 'high', 'medium', 'low'] as const).map((priority) => (
            <li key={priority}>
              <button
                type="button"
                className={`todo-sidebar__item ${filters.priority === priority ? 'todo-sidebar__item--active' : ''}`}
                onClick={() => handlePriorityClick(priority)}
              >
                {priority === 'all' ? 'All' : priority.charAt(0).toUpperCase() + priority.slice(1)}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
};
