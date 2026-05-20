import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../../types/todo.types';

interface AsyncState {
  loading: boolean;
  error: string | null;
}

export interface CategoryState {
  categories: Category[];
  fetchState: AsyncState;
  createState: AsyncState;
  updateState: AsyncState;
  deleteState: AsyncState;
}

const initialAsyncState: AsyncState = { loading: false, error: null };

const initialState: CategoryState = {
  categories: [],
  fetchState: { ...initialAsyncState },
  createState: { ...initialAsyncState },
  updateState: { ...initialAsyncState },
  deleteState: { ...initialAsyncState },
};

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    fetchCategoriesRequest: () => {},
    createCategoryRequest: (
      _state,
      _action: PayloadAction<CreateCategoryPayload>,
    ) => {},
    updateCategoryRequest: (
      _state,
      _action: PayloadAction<{ id: string; payload: UpdateCategoryPayload }>,
    ) => {},
    deleteCategoryRequest: (_state, _action: PayloadAction<string>) => {},

    setFetchLoading: (state, action: PayloadAction<boolean>) => {
      state.fetchState.loading = action.payload;
      if (action.payload) {
        state.fetchState.error = null;
      }
    },
    setFetchError: (state, action: PayloadAction<string>) => {
      state.fetchState.loading = false;
      state.fetchState.error = action.payload;
    },
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
      state.fetchState.loading = false;
      state.fetchState.error = null;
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
    clearCreateError: (state) => {
      state.createState.error = null;
    },
    addCategory: (state, action: PayloadAction<Category>) => {
      state.categories = [action.payload, ...state.categories];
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
    clearUpdateError: (state) => {
      state.updateState.error = null;
    },
    updateCategoryInList: (state, action: PayloadAction<Category>) => {
      const index = state.categories.findIndex(
        (c) => c.id === action.payload.id,
      );
      if (index !== -1) {
        state.categories[index] = action.payload;
      }
      state.updateState.loading = false;
      state.updateState.error = null;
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
    removeCategory: (state, action: PayloadAction<string>) => {
      state.categories = state.categories.filter(
        (c) => c.id !== action.payload,
      );
      state.deleteState.loading = false;
      state.deleteState.error = null;
    },
  },
});

export const categoryActions = categorySlice.actions;
export default categorySlice.reducer;
