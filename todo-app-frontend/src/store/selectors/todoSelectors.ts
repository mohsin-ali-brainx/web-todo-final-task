import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import type { TodoState } from '../slices/todoSlice';
import type { Todo, TodoStats } from '../../types/todo.types';

export const selectTodoState = (state: RootState): TodoState => state.todos;

export const selectTodos = (state: RootState): Todo[] => state.todos.todos;

export const selectSelectedTodo = (state: RootState): Todo | null =>
  state.todos.selectedTodo;

export const selectPanelTodoId = (state: RootState): string | null =>
  state.todos.panelTodoId;

export const selectPanelTodo = createSelector(
  [selectPanelTodoId, selectSelectedTodo, selectTodos],
  (panelTodoId, selectedTodo, todos): Todo | null => {
    if (!panelTodoId) {
      return null;
    }
    if (selectedTodo?.id === panelTodoId) {
      return selectedTodo;
    }
    return todos.find((t) => t.id === panelTodoId) ?? null;
  },
);

export const selectDismissedFetchError = (state: RootState): boolean =>
  state.todos.dismissedFetchError;

export const selectTodoPagination = (
  state: RootState,
): TodoState['pagination'] => state.todos.pagination;

export const selectTodoFilters = (state: RootState): TodoState['filters'] =>
  state.todos.filters;

export const selectTodoStats = (state: RootState): TodoStats => state.todos.stats;

export const selectTodoFetchState = (
  state: RootState,
): TodoState['fetchState'] => state.todos.fetchState;

export const selectTodoCreateState = (
  state: RootState,
): TodoState['createState'] => state.todos.createState;

export const selectTodoUpdateState = (
  state: RootState,
): TodoState['updateState'] => state.todos.updateState;

export const selectTodoDeleteState = (
  state: RootState,
): TodoState['deleteState'] => state.todos.deleteState;

export const selectTodoToggleState = (
  state: RootState,
): TodoState['toggleState'] => state.todos.toggleState;

export const selectPendingDeletes = (state: RootState): string[] =>
  state.todos.pendingDeletes;

export const selectPendingUpdates = (state: RootState): string[] =>
  state.todos.pendingUpdates;

export const selectCompletedTodosCount = (state: RootState): number =>
  state.todos.stats.completed;

export const selectPendingTodosCount = (state: RootState): number =>
  state.todos.stats.pending;

export const selectHighPriorityTodosCount = (state: RootState): number =>
  state.todos.stats.highPriority;
