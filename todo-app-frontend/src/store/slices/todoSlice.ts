import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  CreateTodoPayload,
  Todo,
  TodoFilter,
  TodoPriorityFilter,
  TodoSortBy,
  TodoSortOrder,
  TodoStats,
  UpdateTodoPayload,
} from '../../types/todo.types';
import type { PaginatedData } from '../../types/api.types';

interface AsyncState {
  loading: boolean;
  error: string | null;
}

export interface TodoFilters {
  filter: TodoFilter;
  priority: TodoPriorityFilter;
  category: string;
  search: string;
  sortBy: TodoSortBy;
  sortOrder: TodoSortOrder;
}

export interface TodoState {
  todos: Todo[];
  selectedTodo: Todo | null;
  panelTodoId: string | null;
  pagination: { page: number; totalPages: number; total: number };
  stats: TodoStats;
  filters: TodoFilters;
  fetchState: AsyncState;
  createState: AsyncState;
  updateState: AsyncState;
  deleteState: AsyncState;
  toggleState: AsyncState;
  pendingDeletes: string[];
  pendingUpdates: string[];
  dismissedFetchError: boolean;
}

const initialAsyncState: AsyncState = { loading: false, error: null };

const initialState: TodoState = {
  todos: [],
  selectedTodo: null,
  panelTodoId: null,
  pagination: { page: 1, totalPages: 1, total: 0 },
  stats: { total: 0, completed: 0, pending: 0, highPriority: 0 },
  filters: {
    filter: 'all',
    priority: 'all',
    category: 'all',
    search: '',
    sortBy: 'date',
    sortOrder: 'desc',
  },
  fetchState: { ...initialAsyncState },
  createState: { ...initialAsyncState },
  updateState: { ...initialAsyncState },
  deleteState: { ...initialAsyncState },
  toggleState: { ...initialAsyncState },
  pendingDeletes: [],
  pendingUpdates: [],
  dismissedFetchError: false,
};

const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    fetchTodosRequest: () => {},
    fetchTodoStatsRequest: () => {},
    fetchTodoByIdRequest: (_state, _action: PayloadAction<string>) => {},
    createTodoRequest: (_state, _action: PayloadAction<CreateTodoPayload>) => {},
    updateTodoRequest: (
      _state,
      _action: PayloadAction<{ id: string; payload: UpdateTodoPayload }>,
    ) => {},
    deleteTodoRequest: (_state, _action: PayloadAction<string>) => {},
    toggleTodoRequest: (_state, _action: PayloadAction<string>) => {},
    setFilters: (state, action: PayloadAction<Partial<TodoFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
    clearSelectedTodo: (state) => {
      state.selectedTodo = null;
    },
    setPanelTodoId: (state, action: PayloadAction<string | null>) => {
      state.panelTodoId = action.payload;
    },
    dismissFetchError: (state) => {
      state.dismissedFetchError = true;
      state.fetchState.error = null;
    },

    setFetchLoading: (state, action: PayloadAction<boolean>) => {
      state.fetchState.loading = action.payload;
      if (action.payload) {
        state.fetchState.error = null;
      }
    },
    setFetchError: (state, action: PayloadAction<string>) => {
      state.fetchState.loading = false;
      state.fetchState.error = action.payload;
      state.dismissedFetchError = false;
    },
    setTodosSuccess: (
      state,
      action: PayloadAction<PaginatedData<Todo>>,
    ) => {
      state.todos = action.payload.data;
      state.pagination = {
        page: action.payload.page,
        totalPages: action.payload.totalPages,
        total: action.payload.total,
      };
      state.fetchState.loading = false;
      state.fetchState.error = null;
    },
    setTodoStats: (state, action: PayloadAction<TodoStats>) => {
      state.stats = action.payload;
    },
    setSelectedTodo: (state, action: PayloadAction<Todo | null>) => {
      state.selectedTodo = action.payload;
      state.fetchState.loading = false;
      state.fetchState.error = null;
    },
    setSelectedTodoError: (state, action: PayloadAction<string>) => {
      state.fetchState.loading = false;
      state.fetchState.error = action.payload;
    },
    setCreateLoading: (state, action: PayloadAction<boolean>) => {
      state.createState.loading = action.payload;
      if (action.payload) {
        state.createState.error = null;
      }
    },
    setCreateError: (state, action: PayloadAction<string>) => {
      state.createState.loading = false;
      state.createState.error = action.payload;
    },
    addTodo: (state, action: PayloadAction<Todo>) => {
      state.todos.unshift(action.payload);
      state.pagination.total += 1;
      state.stats.total += 1;
      if (!action.payload.completed) {
        state.stats.pending += 1;
      }
      if (action.payload.priority === 'high' && !action.payload.completed) {
        state.stats.highPriority += 1;
      }
      state.createState.loading = false;
      state.createState.error = null;
    },
    setUpdateLoading: (state, action: PayloadAction<boolean>) => {
      state.updateState.loading = action.payload;
      if (action.payload) {
        state.updateState.error = null;
      }
    },
    setUpdateError: (state, action: PayloadAction<string>) => {
      state.updateState.loading = false;
      state.updateState.error = action.payload;
    },
    addPendingUpdate: (state, action: PayloadAction<string>) => {
      if (!state.pendingUpdates.includes(action.payload)) {
        state.pendingUpdates.push(action.payload);
      }
    },
    removePendingUpdate: (state, action: PayloadAction<string>) => {
      state.pendingUpdates = state.pendingUpdates.filter(
        (id) => id !== action.payload,
      );
    },
    updateTodoInList: (state, action: PayloadAction<Todo>) => {
      const index = state.todos.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.todos[index] = action.payload;
      }
      if (state.selectedTodo?.id === action.payload.id) {
        state.selectedTodo = action.payload;
      }
      state.updateState.loading = false;
      state.updateState.error = null;
    },
    replaceTodo: (state, action: PayloadAction<Todo>) => {
      const index = state.todos.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.todos[index] = action.payload;
      }
      if (state.selectedTodo?.id === action.payload.id) {
        state.selectedTodo = action.payload;
      }
    },
    optimisticToggle: (
      state,
      action: PayloadAction<{ id: string; completed: boolean }>,
    ) => {
      const todo = state.todos.find((t) => t.id === action.payload.id);
      if (todo) {
        todo.completed = action.payload.completed;
      }
      if (state.selectedTodo?.id === action.payload.id) {
        state.selectedTodo.completed = action.payload.completed;
      }
    },
    setDeleteLoading: (state, action: PayloadAction<boolean>) => {
      state.deleteState.loading = action.payload;
      if (action.payload) {
        state.deleteState.error = null;
      }
    },
    setDeleteError: (state, action: PayloadAction<string>) => {
      state.deleteState.loading = false;
      state.deleteState.error = action.payload;
    },
    setToggleLoading: (state, action: PayloadAction<boolean>) => {
      state.toggleState.loading = action.payload;
      if (action.payload) {
        state.toggleState.error = null;
      }
    },
    setToggleError: (state, action: PayloadAction<string>) => {
      state.toggleState.loading = false;
      state.toggleState.error = action.payload;
    },
    clearToggleError: (state) => {
      state.toggleState.error = null;
    },
    addPendingDelete: (state, action: PayloadAction<string>) => {
      if (!state.pendingDeletes.includes(action.payload)) {
        state.pendingDeletes.push(action.payload);
      }
    },
    removePendingDelete: (state, action: PayloadAction<string>) => {
      state.pendingDeletes = state.pendingDeletes.filter(
        (id) => id !== action.payload,
      );
    },
    removeTodoFromList: (state, action: PayloadAction<string>) => {
      const removed = state.todos.find((t) => t.id === action.payload);
      state.todos = state.todos.filter((t) => t.id !== action.payload);
      state.pagination.total = Math.max(0, state.pagination.total - 1);
      if (removed) {
        state.stats.total = Math.max(0, state.stats.total - 1);
        if (removed.completed) {
          state.stats.completed = Math.max(0, state.stats.completed - 1);
        } else {
          state.stats.pending = Math.max(0, state.stats.pending - 1);
        }
        if (removed.priority === 'high' && !removed.completed) {
          state.stats.highPriority = Math.max(0, state.stats.highPriority - 1);
        }
      }
      if (state.selectedTodo?.id === action.payload) {
        state.selectedTodo = null;
      }
      if (state.panelTodoId === action.payload) {
        state.panelTodoId = null;
      }
      state.deleteState.loading = false;
      state.deleteState.error = null;
    },
    applySocketTodoCreated: (state, action: PayloadAction<Todo>) => {
      const exists = state.todos.some((t) => t.id === action.payload.id);
      if (!exists) {
        state.todos.unshift(action.payload);
        state.pagination.total += 1;
      }
    },
    applySocketTodoUpdated: (state, action: PayloadAction<Todo>) => {
      const index = state.todos.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.todos[index] = action.payload;
      }
      if (state.selectedTodo?.id === action.payload.id) {
        state.selectedTodo = action.payload;
      }
    },
    applySocketTodoDeleted: (state, action: PayloadAction<{ id: string }>) => {
      state.todos = state.todos.filter((t) => t.id !== action.payload.id);
      if (state.selectedTodo?.id === action.payload.id) {
        state.selectedTodo = null;
      }
      if (state.panelTodoId === action.payload.id) {
        state.panelTodoId = null;
      }
    },
    applySocketTodoToggle: (
      state,
      action: PayloadAction<{ id: string; completed: boolean }>,
    ) => {
      const todo = state.todos.find((t) => t.id === action.payload.id);
      if (todo) {
        todo.completed = action.payload.completed;
      }
      if (state.selectedTodo?.id === action.payload.id) {
        state.selectedTodo.completed = action.payload.completed;
      }
    },
  },
});

export const todoActions = todoSlice.actions;
export default todoSlice.reducer;
