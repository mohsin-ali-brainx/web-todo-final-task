import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { CONFIRM_MESSAGES } from '../../../constants/ui';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  selectCloseModalsNonce,
  selectCreateTodoModalOpen,
} from '../../../store/selectors/uiSelectors';
import { uiActions } from '../../../store/slices/uiSlice';
import {
  selectDismissedFetchError,
  selectPanelTodo,
  selectPanelTodoId,
  selectTodoCreateState,
  selectTodoFetchState,
  selectTodoPagination,
} from '../../../store/selectors/todoSelectors';
import { categoryActions } from '../../../store/slices/categorySlice';
import { todoActions } from '../../../store/slices/todoSlice';
import { collaborationActions } from '../../../store/slices/collaborationSlice';
import { notificationActions } from '../../../store/slices/notificationSlice';
import type { CreateTodoPayload, Todo, UpdateTodoPayload } from '../../../types/todo.types';
import { TodoDetailPanel } from '../components/TodoDetailPanel';
import { TodoFilters } from '../components/TodoFilters';
import { TodoForm } from '../components/TodoForm';
import { TodoList } from '../components/TodoList';
import { TodoSidebar } from '../components/TodoSidebar';
import { TodoStats } from '../components/TodoStats';

export const TodosPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { page, totalPages } = useAppSelector(selectTodoPagination);
  const { error } = useAppSelector(selectTodoFetchState);
  const { loading: createLoading, error: createError } =
    useAppSelector(selectTodoCreateState);
  const dismissedFetchError = useAppSelector(selectDismissedFetchError);
  const panelTodo = useAppSelector(selectPanelTodo);
  const panelTodoId = useAppSelector(selectPanelTodoId);
  const showCreateModal = useAppSelector(selectCreateTodoModalOpen);
  const closeModalsNonce = useAppSelector(selectCloseModalsNonce);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const wasCreateLoadingRef = useRef(false);

  useEffect(() => {
    dispatch(todoActions.fetchTodosRequest());
    dispatch(todoActions.fetchTodoStatsRequest());
    dispatch(categoryActions.fetchCategoriesRequest());
    dispatch(collaborationActions.fetchPendingInvitesRequest());
    dispatch(notificationActions.fetchUnreadCountRequest());
  }, [dispatch]);

  useEffect(() => {
    if (panelTodoId) {
      dispatch(collaborationActions.fetchCollaboratorsRequest(panelTodoId));
    }
  }, [panelTodoId, dispatch]);

  useEffect(() => {
    setEditingTodo(null);
  }, [closeModalsNonce]);

  useEffect(() => {
    if (
      wasCreateLoadingRef.current &&
      !createLoading &&
      !createError &&
      showCreateModal
    ) {
      dispatch(uiActions.setCreateTodoModalOpen(false));
    }
    wasCreateLoadingRef.current = createLoading;
  }, [createLoading, createError, showCreateModal, dispatch]);

  const openCreateModal = useCallback((): void => {
    dispatch(uiActions.setCreateTodoModalOpen(true));
  }, [dispatch]);

  const closeCreateModal = useCallback((): void => {
    dispatch(uiActions.setCreateTodoModalOpen(false));
  }, [dispatch]);

  const handleToggle = useCallback(
    (id: string): void => {
      dispatch(todoActions.toggleTodoRequest(id));
    },
    [dispatch],
  );

  const handleDelete = useCallback(
    (id: string): void => {
      if (window.confirm(CONFIRM_MESSAGES.DELETE_TODO)) {
        dispatch(todoActions.deleteTodoRequest(id));
      }
    },
    [dispatch],
  );

  const handleEdit = useCallback((todo: Todo): void => {
    setEditingTodo(todo);
  }, []);

  const handleCreate = useCallback(
    (payload: CreateTodoPayload): void => {
      dispatch(todoActions.createTodoRequest(payload));
    },
    [dispatch],
  );

  const handleUpdate = useCallback(
    (payload: CreateTodoPayload): void => {
      if (!editingTodo) {
        return;
      }
      const updatePayload: UpdateTodoPayload = {
        title: payload.title,
        description: payload.description,
        priority: payload.priority,
        categoryId: payload.categoryId ?? null,
        dueDate: payload.dueDate ?? null,
      };
      dispatch(
        todoActions.updateTodoRequest({ id: editingTodo.id, payload: updatePayload }),
      );
      setEditingTodo(null);
    },
    [dispatch, editingTodo],
  );

  const handleOpenPanel = useCallback(
    (todo: Todo): void => {
      dispatch(todoActions.setPanelTodoId(todo.id));
      dispatch(todoActions.fetchTodoByIdRequest(todo.id));
    },
    [dispatch],
  );

  const handleClosePanel = useCallback((): void => {
    dispatch(todoActions.setPanelTodoId(null));
    dispatch(collaborationActions.clearCollaborators());
  }, [dispatch]);

  const handlePageChange = useCallback(
    (newPage: number): void => {
      dispatch(todoActions.setPage(newPage));
    },
    [dispatch],
  );

  const handleDismissError = useCallback((): void => {
    dispatch(todoActions.dismissFetchError());
  }, [dispatch]);

  const showErrorBanner = error && !dismissedFetchError;

  return (
    <div className="todos-page">
      <div className="todos-page__layout">
        <TodoSidebar />

        <div className="todos-page__main">
          {showErrorBanner && (
            <div className="todos-page__error-banner" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="todos-page__error-dismiss"
                onClick={handleDismissError}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <TodoStats />
          <TodoFilters onAddClick={openCreateModal} />
          <TodoList
            onToggle={handleToggle}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onOpen={handleOpenPanel}
            onCreateClick={openCreateModal}
          />

          {totalPages > 1 && (
            <div className="todos-page__pagination">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </Button>
              <span className="todos-page__page-info">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        className="todos-page__fab"
        onClick={openCreateModal}
        aria-label="Add todo"
      >
        +
      </button>

      {panelTodoId && (
        <>
          <button
            type="button"
            className="todo-detail-backdrop"
            onClick={handleClosePanel}
            aria-label="Close detail panel"
          />
          <aside className="todo-detail-drawer animate-slide-in-right">
            {panelTodo ? (
              <TodoDetailPanel
                todo={panelTodo}
                onClose={handleClosePanel}
                onDelete={handleDelete}
              />
            ) : (
              <div className="todo-detail-drawer__loading">Loading...</div>
            )}
          </aside>
        </>
      )}

      <Modal
        isOpen={showCreateModal}
        onClose={closeCreateModal}
        title="Create todo"
        size="md"
      >
        <TodoForm
          onSubmit={handleCreate}
          onCancel={closeCreateModal}
          submitLabel="Create Todo"
        />
      </Modal>

      <Modal
        isOpen={!!editingTodo}
        onClose={() => setEditingTodo(null)}
        title="Edit todo"
        size="md"
      >
        {editingTodo && (
          <TodoForm
            initialValues={editingTodo}
            onSubmit={handleUpdate}
            onCancel={() => setEditingTodo(null)}
            submitLabel="Save Changes"
            isEdit
          />
        )}
      </Modal>
    </div>
  );
};
