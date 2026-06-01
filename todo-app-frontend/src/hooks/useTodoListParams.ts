import { useMemo } from 'react';
import { PAGINATION } from '../constants/config';
import { useAppSelector } from '../store/hooks';
import {
  selectTodoFilters,
  selectTodoPage,
} from '../store/selectors/uiSelectors';
import type { TodoQueryParams } from '../types/todo.types';

export function useTodoListParams(): TodoQueryParams {
  const filters = useAppSelector(selectTodoFilters);
  const page = useAppSelector(selectTodoPage);

  return useMemo(
    () => ({
      filter: filters.filter,
      priority: filters.priority,
      category: filters.category,
      search: filters.search || undefined,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
      page,
      limit: PAGINATION.DEFAULT_LIMIT,
    }),
    [filters, page],
  );
}
