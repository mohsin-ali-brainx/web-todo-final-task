import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Modal } from '../../../components/ui/Modal';
import { Spinner } from '../../../components/ui/Spinner';
import { CONFIRM_MESSAGES, EMPTY_STATE_MESSAGES } from '../../../constants/ui';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  selectCategories,
  selectCategoryCreateState,
  selectCategoryDeleteState,
  selectCategoryFetchState,
  selectCategoryUpdateState,
} from '../../../store/selectors/categorySelectors';
import { categoryActions } from '../../../store/slices/categorySlice';
import type { Category, CreateCategoryPayload } from '../../../types/todo.types';
import { CategoryCard } from '../components/CategoryCard';
import { CategoryForm } from '../components/CategoryForm';

export const CategoriesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(selectCategories);
  const { loading: fetchLoading, error: fetchError } =
    useAppSelector(selectCategoryFetchState);
  const createState = useAppSelector(selectCategoryCreateState);
  const updateState = useAppSelector(selectCategoryUpdateState);
  const deleteState = useAppSelector(selectCategoryDeleteState);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const wasCreateLoadingRef = useRef(false);
  const wasUpdateLoadingRef = useRef(false);

  useEffect(() => {
    dispatch(categoryActions.fetchCategoriesRequest());
  }, [dispatch]);

  useEffect(() => {
    if (
      wasCreateLoadingRef.current &&
      !createState.loading &&
      !createState.error &&
      showCreateModal
    ) {
      setShowCreateModal(false);
    }
    wasCreateLoadingRef.current = createState.loading;
  }, [createState.loading, createState.error, showCreateModal]);

  useEffect(() => {
    if (
      wasUpdateLoadingRef.current &&
      !updateState.loading &&
      !updateState.error &&
      editingCategory
    ) {
      setEditingCategory(null);
    }
    wasUpdateLoadingRef.current = updateState.loading;
  }, [updateState.loading, updateState.error, editingCategory]);

  useEffect(() => {
    if (!deleteState.loading && deletingId) {
      setDeletingId(null);
    }
  }, [deleteState.loading, deletingId]);

  const openCreate = useCallback((): void => {
    dispatch(categoryActions.clearCreateError());
    setShowCreateModal(true);
  }, [dispatch]);

  const openEdit = useCallback(
    (category: Category): void => {
      dispatch(categoryActions.clearUpdateError());
      setEditingCategory(category);
    },
    [dispatch],
  );

  const handleCreate = useCallback(
    (payload: CreateCategoryPayload): void => {
      dispatch(categoryActions.createCategoryRequest(payload));
    },
    [dispatch],
  );

  const handleUpdate = useCallback(
    (payload: CreateCategoryPayload): void => {
      if (!editingCategory) {
        return;
      }
      dispatch(
        categoryActions.updateCategoryRequest({
          id: editingCategory.id,
          payload,
        }),
      );
    },
    [dispatch, editingCategory],
  );

  const handleDelete = useCallback(
    (id: string): void => {
      if (window.confirm(CONFIRM_MESSAGES.DELETE_CATEGORY)) {
        setDeletingId(id);
        dispatch(categoryActions.deleteCategoryRequest(id));
      }
    },
    [dispatch],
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

      {deleteState.error && (
        <div className="categories-page__error" role="alert">
          {deleteState.error}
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
              deleteLoading={deleteState.loading && deletingId === category.id}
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
          loading={createState.loading}
          error={createState.error}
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
            loading={updateState.loading}
            error={updateState.error}
            submitLabel="Save Changes"
          />
        )}
      </Modal>
    </div>
  );
};
