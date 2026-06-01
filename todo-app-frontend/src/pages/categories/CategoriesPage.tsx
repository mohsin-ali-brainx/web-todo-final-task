import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
} from '../../api';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';
import { CONFIRM_MESSAGES, EMPTY_STATE_MESSAGES } from '../../constants/ui';
import { useAppDispatch } from '../../store/hooks';
import { uiActions } from '../../store/slices/uiSlice';
import { extractErrorMessage } from '../../utils/errorHandler';
import type { Category, CreateCategoryPayload } from '../../types/todo.types';
import { CategoryCard } from './components/CategoryCard';
import { CategoryForm } from './components/CategoryForm';

export const CategoriesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    data: categories = [],
    isLoading: fetchLoading,
    error: fetchQueryError,
  } = useGetCategoriesQuery();
  const [createCategory, createState] = useCreateCategoryMutation();
  const [updateCategory, updateState] = useUpdateCategoryMutation();
  const [deleteCategory, deleteState] = useDeleteCategoryMutation();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const wasCreateLoadingRef = useRef(false);
  const wasUpdateLoadingRef = useRef(false);

  const fetchError = fetchQueryError
    ? extractErrorMessage(fetchQueryError)
    : null;
  const deleteError = deleteState.error
    ? extractErrorMessage(deleteState.error)
    : null;

  useEffect(() => {
    if (
      wasCreateLoadingRef.current &&
      !createState.isLoading &&
      !createState.error &&
      showCreateModal
    ) {
      setShowCreateModal(false);
    }
    wasCreateLoadingRef.current = createState.isLoading;
  }, [createState.isLoading, createState.error, showCreateModal]);

  useEffect(() => {
    if (
      wasUpdateLoadingRef.current &&
      !updateState.isLoading &&
      !updateState.error &&
      editingCategory
    ) {
      setEditingCategory(null);
    }
    wasUpdateLoadingRef.current = updateState.isLoading;
  }, [updateState.isLoading, updateState.error, editingCategory]);

  useEffect(() => {
    if (!deleteState.isLoading && deletingId) {
      setDeletingId(null);
    }
  }, [deleteState.isLoading, deletingId]);

  const openCreate = useCallback((): void => {
    setShowCreateModal(true);
  }, []);

  const openEdit = useCallback((category: Category): void => {
    setEditingCategory(category);
  }, []);

  const handleCreate = useCallback(
    (payload: CreateCategoryPayload): void => {
      void createCategory(payload).then((result) => {
        if ('data' in result && result.data) {
          dispatch(
            uiActions.showToast({
              message: 'Category created',
              type: 'success',
            }),
          );
        }
      });
    },
    [createCategory, dispatch],
  );

  const handleUpdate = useCallback(
    (payload: CreateCategoryPayload): void => {
      if (!editingCategory) {
        return;
      }
      void updateCategory({
        id: editingCategory.id,
        payload,
      }).then((result) => {
        if ('data' in result && result.data) {
          dispatch(
            uiActions.showToast({
              message: 'Category updated',
              type: 'success',
            }),
          );
        }
      });
    },
    [updateCategory, editingCategory, dispatch],
  );

  const handleDelete = useCallback(
    (id: string): void => {
      if (window.confirm(CONFIRM_MESSAGES.DELETE_CATEGORY)) {
        setDeletingId(id);
        void deleteCategory(id).then((result) => {
          if ('data' in result && result.data) {
            dispatch(
              uiActions.showToast({
                message: 'Category deleted',
                type: 'success',
              }),
            );
          }
        });
      }
    },
    [deleteCategory, dispatch],
  );

  if (fetchLoading && categories.length === 0) {
    return (
      <div className="categories-page categories-page--loading">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="categories-page">
      <header className="categories-page__header">
        <div>
          <h1 className="categories-page__title">Categories</h1>
          <p className="categories-page__subtitle">
            Organize todos with custom labels and colors
          </p>
        </div>
        <Button onClick={openCreate}>+ New Category</Button>
      </header>

      {fetchError && (
        <div className="categories-page__error" role="alert">
          {fetchError}
        </div>
      )}

      {deleteError && (
        <div className="categories-page__error" role="alert">
          {deleteError}
        </div>
      )}

      {categories.length === 0 && !fetchLoading ? (
        <EmptyState
          icon={<span>🏷️</span>}
          title={EMPTY_STATE_MESSAGES.CATEGORIES}
          description="Create categories to filter and assign todos"
          actionLabel="+ New Category"
          onAction={openCreate}
        />
      ) : (
        <div className="categories-page__grid">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onEdit={openEdit}
              onDelete={handleDelete}
              deleteLoading={deleteState.isLoading && deletingId === category.id}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="New category"
        size="md"
      >
        <CategoryForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
          loading={createState.isLoading}
          error={
            createState.error ? extractErrorMessage(createState.error) : null
          }
          submitLabel="Create Category"
        />
      </Modal>

      <Modal
        isOpen={!!editingCategory}
        onClose={() => setEditingCategory(null)}
        title="Edit category"
        size="md"
      >
        {editingCategory && (
          <CategoryForm
            initialValues={editingCategory}
            onSubmit={handleUpdate}
            onCancel={() => setEditingCategory(null)}
            loading={updateState.isLoading}
            error={
              updateState.error ? extractErrorMessage(updateState.error) : null
            }
            submitLabel="Save Changes"
          />
        )}
      </Modal>
    </div>
  );
};
