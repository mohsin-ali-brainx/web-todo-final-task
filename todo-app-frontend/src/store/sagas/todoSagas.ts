import { put, select, takeEvery, takeLatest } from 'redux-saga/effects';
import type { PayloadAction } from '@reduxjs/toolkit';
import { todosApi } from '../../api/todosEndpoints';
import { callEndpoint, getEndpointError } from '../../api/sagaUtils';
import { PAGINATION } from '../../constants/config';
import type { PaginatedData } from '../../types/api.types';
import type {
  CreateTodoPayload,
  Todo,
  TodoStats,
  UpdateTodoPayload,
} from '../../types/todo.types';
import { extractErrorMessage } from '../../utils/errorHandler';
import {
  selectTodoFilters,
  selectTodoPagination,
  selectTodos,
} from '../selectors/todoSelectors';
import { todoActions } from '../slices/todoSlice';
import type { TodoState } from '../slices/todoSlice';

function* fetchTodosWorker(): Generator {
  yield put(todoActions.setFetchLoading(true));
  const filters = (yield select(selectTodoFilters)) as TodoState['filters'];
  const pagination = (yield select(selectTodoPagination)) as TodoState['pagination'];

  const result = yield* callEndpoint(todosApi.endpoints.getTodos, {
    filter: filters.filter,
    priority: filters.priority,
    category: filters.category,
    search: filters.search || undefined,
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
    page: pagination.page,
    limit: PAGINATION.DEFAULT_LIMIT,
  });

  if (result.data) {
    yield put(todoActions.setTodosSuccess(result.data as PaginatedData<Todo>));
  } else {
    yield put(
      todoActions.setFetchError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* fetchTodoStatsWorker(): Generator {
  const result = yield* callEndpoint(todosApi.endpoints.getTodoStats, undefined);
  if (result.data) {
    yield put(todoActions.setTodoStats(result.data as TodoStats));
  }
}

function* fetchTodoByIdWorker(
  action: PayloadAction<string>,
): Generator {
  yield put(todoActions.setFetchLoading(true));
  const result = yield* callEndpoint(
    todosApi.endpoints.getTodoById,
    action.payload,
  );
  if (result.data) {
    yield put(todoActions.setSelectedTodo(result.data as Todo));
  } else {
    yield put(
      todoActions.setSelectedTodoError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* createTodoWorker(
  action: PayloadAction<CreateTodoPayload>,
): Generator {
  yield put(todoActions.setCreateLoading(true));
  const result = yield* callEndpoint(
    todosApi.endpoints.createTodo,
    action.payload,
  );
  if (result.data) {
    yield put(todoActions.addTodo(result.data as Todo));
    yield put(todoActions.fetchTodoStatsRequest());
  } else {
    yield put(
      todoActions.setCreateError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* updateTodoWorker(
  action: PayloadAction<{ id: string; payload: UpdateTodoPayload }>,
): Generator {
  yield put(todoActions.setUpdateLoading(true));
  yield put(todoActions.addPendingUpdate(action.payload.id));
  const result = yield* callEndpoint(todosApi.endpoints.updateTodo, {
    id: action.payload.id,
    payload: action.payload.payload,
  });
  if (result.data) {
    yield put(todoActions.updateTodoInList(result.data as Todo));
    yield put(todoActions.fetchTodoStatsRequest());
  } else {
    yield put(
      todoActions.setUpdateError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
  yield put(todoActions.removePendingUpdate(action.payload.id));
}

function* deleteTodoWorker(action: PayloadAction<string>): Generator {
  yield put(todoActions.setDeleteLoading(true));
  yield put(todoActions.addPendingDelete(action.payload));
  const result = yield* callEndpoint(
    todosApi.endpoints.deleteTodo,
    action.payload,
  );
  if (result.data) {
    yield put(todoActions.removeTodoFromList(action.payload));
    yield put(todoActions.fetchTodoStatsRequest());
  } else {
    yield put(
      todoActions.setDeleteError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
  yield put(todoActions.removePendingDelete(action.payload));
}

function* toggleTodoWorker(action: PayloadAction<string>): Generator {
  const todos = (yield select(selectTodos)) as Todo[];
  const existing = todos.find((t) => t.id === action.payload);
  const previousCompleted = existing?.completed;

  if (existing) {
    yield put(
      todoActions.optimisticToggle({
        id: action.payload,
        completed: !existing.completed,
      }),
    );
  }

  yield put(todoActions.setToggleLoading(true));
  const result = yield* callEndpoint(
    todosApi.endpoints.toggleTodo,
    action.payload,
  );
  if (result.data) {
    yield put(todoActions.updateTodoInList(result.data as Todo));
    yield put(todoActions.clearToggleError());
    yield put(todoActions.fetchTodoStatsRequest());
  } else {
    if (previousCompleted !== undefined) {
      yield put(
        todoActions.optimisticToggle({
          id: action.payload,
          completed: previousCompleted,
        }),
      );
    }
    yield put(
      todoActions.setToggleError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
  yield put(todoActions.setToggleLoading(false));
}

export function* todoSagas(): Generator {
  yield takeLatest(todoActions.fetchTodosRequest.type, fetchTodosWorker);
  yield takeLatest(todoActions.fetchTodoStatsRequest.type, fetchTodoStatsWorker);
  yield takeLatest(todoActions.fetchTodoByIdRequest.type, fetchTodoByIdWorker);
  yield takeEvery(todoActions.createTodoRequest.type, createTodoWorker);
  yield takeEvery(todoActions.updateTodoRequest.type, updateTodoWorker);
  yield takeEvery(todoActions.deleteTodoRequest.type, deleteTodoWorker);
  yield takeEvery(todoActions.toggleTodoRequest.type, toggleTodoWorker);
  yield takeLatest(todoActions.setFilters.type, fetchTodosWorker);
  yield takeLatest(todoActions.setPage.type, fetchTodosWorker);
}
