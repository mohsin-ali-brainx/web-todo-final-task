import { put, takeLatest } from 'redux-saga/effects';
import type { PayloadAction } from '@reduxjs/toolkit';
import { categoriesApi } from '../../api/categoriesEndpoints';
import { callEndpoint, getEndpointError } from '../../api/sagaUtils';
import { SUCCESS_MESSAGES } from '../../constants/ui';
import type {
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '../../types/todo.types';
import { extractErrorMessage } from '../../utils/errorHandler';
import { categoryActions } from '../slices/categorySlice';
import { todoActions } from '../slices/todoSlice';
import { uiActions } from '../slices/uiSlice';

function* fetchCategoriesWorker(): Generator {
  yield put(categoryActions.setFetchLoading(true));
  const result = yield* callEndpoint(
    categoriesApi.endpoints.getCategories,
    undefined,
  );
  if (result.data) {
    yield put(categoryActions.setCategories(result.data as Category[]));
  } else {
    yield put(
      categoryActions.setFetchError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* createCategoryWorker(
  action: PayloadAction<CreateCategoryPayload>,
): Generator {
  yield put(categoryActions.setCreateLoading(true));
  const result = yield* callEndpoint(
    categoriesApi.endpoints.createCategory,
    action.payload,
  );
  if (result.data) {
    yield put(categoryActions.addCategory(result.data as Category));
    yield put(
      uiActions.showToast({
        type: 'success',
        message: SUCCESS_MESSAGES.CATEGORY_CREATED,
      }),
    );
  } else {
    yield put(
      categoryActions.setCreateError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* updateCategoryWorker(
  action: PayloadAction<{ id: string; payload: UpdateCategoryPayload }>,
): Generator {
  yield put(categoryActions.setUpdateLoading(true));
  const result = yield* callEndpoint(categoriesApi.endpoints.updateCategory, {
    id: action.payload.id,
    payload: action.payload.payload,
  });
  if (result.data) {
    yield put(categoryActions.updateCategoryInList(result.data as Category));
    yield put(
      uiActions.showToast({
        type: 'success',
        message: SUCCESS_MESSAGES.CATEGORY_UPDATED,
      }),
    );
  } else {
    yield put(
      categoryActions.setUpdateError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* deleteCategoryWorker(action: PayloadAction<string>): Generator {
  yield put(categoryActions.setDeleteLoading(true));
  const result = yield* callEndpoint(
    categoriesApi.endpoints.deleteCategory,
    action.payload,
  );
  if (result.data) {
    yield put(categoryActions.removeCategory(action.payload));
    yield put(todoActions.fetchTodosRequest());
    yield put(
      uiActions.showToast({
        type: 'success',
        message: SUCCESS_MESSAGES.CATEGORY_DELETED,
      }),
    );
  } else {
    yield put(
      categoryActions.setDeleteError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

export function* categorySagas(): Generator {
  yield takeLatest(
    categoryActions.fetchCategoriesRequest.type,
    fetchCategoriesWorker,
  );
  yield takeLatest(
    categoryActions.createCategoryRequest.type,
    createCategoryWorker,
  );
  yield takeLatest(
    categoryActions.updateCategoryRequest.type,
    updateCategoryWorker,
  );
  yield takeLatest(
    categoryActions.deleteCategoryRequest.type,
    deleteCategoryWorker,
  );
}
