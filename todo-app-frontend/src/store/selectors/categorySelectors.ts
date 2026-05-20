import type { RootState } from '../index';
import type { CategoryState } from '../slices/categorySlice';
import type { Category } from '../../types/todo.types';

export const selectCategoryState = (state: RootState): CategoryState =>
  state.categories;

export const selectCategories = (state: RootState): Category[] =>
  state.categories.categories;

export const selectCategoryFetchState = (state: RootState) =>
  state.categories.fetchState;

export const selectCategoryCreateState = (state: RootState) =>
  state.categories.createState;

export const selectCategoryUpdateState = (state: RootState) =>
  state.categories.updateState;

export const selectCategoryDeleteState = (state: RootState) =>
  state.categories.deleteState;

export const selectCategoryById = (
  state: RootState,
  id: string,
): Category | undefined =>
  state.categories.categories.find((c) => c.id === id);
