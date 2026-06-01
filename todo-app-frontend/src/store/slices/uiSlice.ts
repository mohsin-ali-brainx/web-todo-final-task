import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ToastType } from '../../components/ui/Toast';
import type { NotificationFilter } from '../../types/notification.types';
import type {
  TodoFilter,
  TodoPriorityFilter,
  TodoSortBy,
  TodoSortOrder,
} from '../../types/todo.types';

export interface ToastItem {
  id: string;
  message: string;
  title?: string;
  type?: ToastType;
}

export interface TodoFilters {
  filter: TodoFilter;
  priority: TodoPriorityFilter;
  category: string;
  search: string;
  sortBy: TodoSortBy;
  sortOrder: TodoSortOrder;
}

export interface UiState {
  toasts: ToastItem[];
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  createTodoModalOpen: boolean;
  closeModalsNonce: number;
  todoFilters: TodoFilters;
  todoPage: number;
  panelTodoId: string | null;
  dismissedTodoFetchError: boolean;
  notificationFilter: NotificationFilter;
  notificationPage: number;
}

const initialState: UiState = {
  toasts: [],
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  createTodoModalOpen: false,
  closeModalsNonce: 0,
  todoFilters: {
    filter: 'all',
    priority: 'all',
    category: 'all',
    search: '',
    sortBy: 'date',
    sortOrder: 'desc',
  },
  todoPage: 1,
  panelTodoId: null,
  dismissedTodoFetchError: false,
  notificationFilter: 'all',
  notificationPage: 1,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: (
      state,
      action: PayloadAction<Omit<ToastItem, 'id'> & { id?: string }>,
    ) => {
      state.toasts.push({
        id: action.payload.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        message: action.payload.message,
        title: action.payload.title,
        type: action.payload.type ?? 'info',
      });
    },
    removeToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    setMobileSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileSidebarOpen = action.payload;
    },
    setCreateTodoModalOpen: (state, action: PayloadAction<boolean>) => {
      state.createTodoModalOpen = action.payload;
    },
    requestCloseModals: (state) => {
      state.createTodoModalOpen = false;
      state.closeModalsNonce += 1;
    },
    setTodoFilters: (state, action: PayloadAction<Partial<TodoFilters>>) => {
      state.todoFilters = { ...state.todoFilters, ...action.payload };
      state.todoPage = 1;
    },
    setTodoPage: (state, action: PayloadAction<number>) => {
      state.todoPage = action.payload;
    },
    setPanelTodoId: (state, action: PayloadAction<string | null>) => {
      state.panelTodoId = action.payload;
    },
    dismissTodoFetchError: (state) => {
      state.dismissedTodoFetchError = true;
    },
    setNotificationFilter: (
      state,
      action: PayloadAction<NotificationFilter>,
    ) => {
      state.notificationFilter = action.payload;
      state.notificationPage = 1;
    },
    setNotificationPage: (state, action: PayloadAction<number>) => {
      state.notificationPage = action.payload;
    },
  },
});

export const uiActions = uiSlice.actions;
export default uiSlice.reducer;
