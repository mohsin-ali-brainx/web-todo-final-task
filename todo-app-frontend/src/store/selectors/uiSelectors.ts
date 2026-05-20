import type { RootState } from '../index';
import type { UiState } from '../slices/uiSlice';

export const selectUiState = (state: RootState): UiState => state.ui;

export const selectToasts = (state: RootState) => state.ui.toasts;

export const selectSidebarCollapsed = (state: RootState): boolean =>
  state.ui.sidebarCollapsed;

export const selectMobileSidebarOpen = (state: RootState): boolean =>
  state.ui.mobileSidebarOpen;

export const selectCreateTodoModalOpen = (state: RootState): boolean =>
  state.ui.createTodoModalOpen;

export const selectCloseModalsNonce = (state: RootState): number =>
  state.ui.closeModalsNonce;
