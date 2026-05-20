import { Button } from '../../../components/ui/Button';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectCategories } from '../../../store/selectors/categorySelectors';
import { selectTodoFilters } from '../../../store/selectors/todoSelectors';
import { todoActions } from '../../../store/slices/todoSlice';
import { PRIORITY_FILTER_OPTIONS, SORT_OPTIONS } from '../../../constants/ui';
import type {
  TodoFilter,
  TodoPriorityFilter,
  TodoSortBy,
  TodoSortOrder,
} from '../../../types/todo.types';

function isTodoPriorityFilter(value: string): value is TodoPriorityFilter {
  return (PRIORITY_FILTER_OPTIONS as readonly string[]).includes(value);
}

function isTodoSortBy(value: string): value is TodoSortBy {
  return (SORT_OPTIONS as readonly string[]).includes(value);
}

const statusTabs: { value: TodoFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Done' },
];

interface TodoFiltersProps {
  onAddClick: () => void;
}

export const TodoFilters: React.FC<TodoFiltersProps> = ({ onAddClick }) => {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectTodoFilters);
  const categories = useAppSelector(selectCategories);

  const updateFilter = <K extends keyof typeof filters>(
    key: K,
    value: (typeof filters)[K],
  ): void => {
    dispatch(todoActions.setFilters({ [key]: value }));
    dispatch(todoActions.setPage(1));
  };

  const toggleSortOrder = (): void => {
    const next: TodoSortOrder = filters.sortOrder === 'asc' ? 'desc' : 'asc';
    updateFilter('sortOrder', next);
  };

  return (
    <div className="todo-toolbar">
      <div className="todo-toolbar__tabs" role="tablist">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={filters.filter === tab.value}
            className={`todo-toolbar__tab ${filters.filter === tab.value ? 'todo-toolbar__tab--active' : ''}`}
            onClick={() => updateFilter('filter', tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="todo-toolbar__controls">
        <select
          value={filters.priority}
          onChange={(e) => {
            const value = e.target.value;
            if (isTodoPriorityFilter(value)) {
              updateFilter('priority', value);
            }
          }}
          className="todo-toolbar__select"
          aria-label="Filter by priority"
        >
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="todo-toolbar__select"
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={filters.sortBy}
          onChange={(e) => {
            const value = e.target.value;
            if (isTodoSortBy(value)) {
              updateFilter('sortBy', value);
            }
          }}
          className="todo-toolbar__select"
          aria-label="Sort by"
        >
          <option value="date">Date</option>
          <option value="priority">Priority</option>
          <option value="title">Title</option>
        </select>

        <button
          type="button"
          className="todo-toolbar__sort-toggle"
          onClick={toggleSortOrder}
          aria-label={`Sort ${filters.sortOrder === 'asc' ? 'ascending' : 'descending'}`}
        >
          {filters.sortOrder === 'asc' ? '↑' : '↓'}
        </button>

        <Button className="todo-toolbar__add" onClick={onAddClick}>
          + Add
        </Button>
      </div>
    </div>
  );
};
