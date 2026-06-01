import type { RootState } from '../index';
import type { TodoFilters, UiState } from '../slices/uiSlice';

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

export const selectTodoFilters = (state: RootState): TodoFilters =>
  state.ui.todoFilters;

export const selectTodoPage = (state: RootState): number => state.ui.todoPage;

export const selectPanelTodoId = (state: RootState): string | null =>
  state.ui.panelTodoId;

export const selectDismissedTodoFetchError = (state: RootState): boolean =>
  state.ui.dismissedTodoFetchError;

export const selectNotificationFilter = (
  state: RootState,
): UiState['notificationFilter'] => state.ui.notificationFilter;

export const selectNotificationPage = (state: RootState): number =>
  state.ui.notificationPage;
