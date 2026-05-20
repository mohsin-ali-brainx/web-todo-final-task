import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ToastType } from '../../components/ui/Toast';

export interface ToastItem {
  id: string;
  message: string;
  title?: string;
  type?: ToastType;
}

export interface UiState {
  toasts: ToastItem[];
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  createTodoModalOpen: boolean;
  closeModalsNonce: number;
}

const initialState: UiState = {
  toasts: [],
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  createTodoModalOpen: false,
  closeModalsNonce: 0,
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
  },
});

export const uiActions = uiSlice.actions;
export default uiSlice.reducer;
