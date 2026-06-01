import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { CONFIRM_MESSAGES } from '../../constants/ui';
import {
  useCreateTodoMutation,
  useDeleteTodoMutation,
  useGetTodoByIdQuery,
  useGetTodosQuery,
  useToggleTodoMutation,
  useUpdateTodoMutation,
} from '../../api';
import { useTodoListParams } from '../../hooks/useTodoListParams';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  selectCloseModalsNonce,
  selectCreateTodoModalOpen,
  selectDismissedTodoFetchError,
  selectPanelTodoId,
} from '../../store/selectors/uiSelectors';
import { uiActions } from '../../store/slices/uiSlice';
import { extractErrorMessage } from '../../utils/errorHandler';
import type { CreateTodoPayload, Todo, UpdateTodoPayload } from '../../types/todo.types';
import { TodoDetailPanel } from './components/TodoDetailPanel';
import { TodoFilters } from './components/TodoFilters';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { TodoSidebar } from './components/TodoSidebar';
import { TodoStats } from './components/TodoStats';

export const TodosPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const listParams = useTodoListParams();
  const dismissedFetchError = useAppSelector(selectDismissedTodoFetchError);
  const panelTodoId = useAppSelector(selectPanelTodoId);
  const showCreateModal = useAppSelector(selectCreateTodoModalOpen);
  const closeModalsNonce = useAppSelector(selectCloseModalsNonce);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const wasCreateLoadingRef = useRef(false);

  const {
    data: listData,
    isLoading: listLoading,
    isFetching: listFetching,
    error: listError,
  } = useGetTodosQuery(listParams);

  const {
    data: panelTodo,
    isLoading: panelLoading,
    isFetching: panelFetching,
  } = useGetTodoByIdQuery(panelTodoId ?? '', { skip: !panelTodoId });

  const [createTodo, createState] = useCreateTodoMutation();
  const [updateTodo, updateState] = useUpdateTodoMutation();
  const [deleteTodo] = useDeleteTodoMutation();
  const [toggleTodo] = useToggleTodoMutation();

  const page = listData?.page ?? listParams.page ?? 1;
  const totalPages = listData?.totalPages ?? 1;
  const fetchError = listError ? extractErrorMessage(listError) : null;
  const showErrorBanner = fetchError && !dismissedFetchError;

  useEffect(() => {
    setEditingTodo(null);
  }, [closeModalsNonce]);

  useEffect(() => {
    if (
      wasCreateLoadingRef.current &&
      !createState.isLoading &&
      !createState.error &&
      showCreateModal
    ) {
      dispatch(uiActions.setCreateTodoModalOpen(false));
    }
    wasCreateLoadingRef.current = createState.isLoading;
  }, [createState.isLoading, createState.error, showCreateModal, dispatch]);

  const openCreateModal = useCallback((): void => {
    dispatch(uiActions.setCreateTodoModalOpen(true));
  }, [dispatch]);

  const closeCreateModal = useCallback((): void => {
    dispatch(uiActions.setCreateTodoModalOpen(false));
  }, [dispatch]);

  const handleToggle = useCallback(
    (id: string): void => {
      void toggleTodo(id);
    },
    [toggleTodo],
  );

  const handleDelete = useCallback(
    (id: string): void => {
      if (window.confirm(CONFIRM_MESSAGES.DELETE_TODO)) {
        setDeletingIds((prev) => [...prev, id]);
        void deleteTodo(id).finally(() => {
          setDeletingIds((prev) => prev.filter((x) => x !== id));
        });
      }
    },
    [deleteTodo],
  );

  const handleEdit = useCallback((todo: Todo): void => {
    setEditingTodo(todo);
  }, []);

  const handleCreate = useCallback(
    (payload: CreateTodoPayload): void => {
      void createTodo(payload);
    },
    [createTodo],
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
      void updateTodo({ id: editingTodo.id, payload: updatePayload });
      setEditingTodo(null);
    },
    [updateTodo, editingTodo],
  );

  const handleOpenPanel = useCallback(
    (todo: Todo): void => {
      dispatch(uiActions.setPanelTodoId(todo.id));
    },
    [dispatch],
  );

  const handleClosePanel = useCallback((): void => {
    dispatch(uiActions.setPanelTodoId(null));
  }, [dispatch]);

  const handlePageChange = useCallback(
    (newPage: number): void => {
      dispatch(uiActions.setTodoPage(newPage));
    },
    [dispatch],
  );

  const handleDismissError = useCallback((): void => {
    dispatch(uiActions.dismissTodoFetchError());
  }, [dispatch]);

  const panelLoadingState = panelLoading || panelFetching;

  return (
    <div className="todos-page">
      <div className="todos-page__layout">
        <TodoSidebar />

        <div className="todos-page__main">
          {showErrorBanner && (
            <div className="todos-page__error-banner" role="alert">
              <span>{fetchError}</span>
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
            todos={listData?.data ?? []}
            loading={(listLoading || listFetching) && !listData}
            pendingDeletes={deletingIds}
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
            {panelTodo && !panelLoadingState ? (
              <TodoDetailPanel
                todo={panelTodo}
                onClose={handleClosePanel}
                onDelete={handleDelete}
                updateLoading={updateState.isLoading}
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
          loading={createState.isLoading}
          error={
            createState.error ? extractErrorMessage(createState.error) : null
          }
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
            loading={updateState.isLoading}
            error={
              updateState.error ? extractErrorMessage(updateState.error) : null
            }
          />
        )}
      </Modal>
    </div>
  );
};
