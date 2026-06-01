import type { PaginatedData } from '../types/api.types';
import type { PendingInvite } from '../types/collaboration.types';
import type { Notification } from '../types/notification.types';
import type { Todo } from '../types/todo.types';
import type { AppDispatch, RootState } from '../store';
import { collaborationApi } from './collaborationEndpoints';
import { notificationsApi } from './notificationsEndpoints';
import { todosApi } from './todosEndpoints';

function patchAllTodoListQueries(
  dispatch: AppDispatch,
  getState: () => RootState,
  updater: (draft: PaginatedData<Todo>) => void,
): void {
  const cachedArgs = todosApi.util.selectCachedArgsForQuery(
    getState(),
    'getTodos',
  );
  for (const args of cachedArgs) {
    dispatch(todosApi.util.updateQueryData('getTodos', args, updater));
  }
}

export function applySocketTodoCreated(
  dispatch: AppDispatch,
  getState: () => RootState,
  todo: Todo,
): void {
  patchAllTodoListQueries(dispatch, getState, (draft) => {
    if (!draft.data.some((t) => t.id === todo.id)) {
      draft.data.unshift(todo);
      draft.total += 1;
    }
  });
  dispatch(todosApi.util.invalidateTags(['TodoStats']));
}

export function applySocketTodoUpdated(
  dispatch: AppDispatch,
  getState: () => RootState,
  todo: Todo,
): void {
  patchAllTodoListQueries(dispatch, getState, (draft) => {
    const index = draft.data.findIndex((t) => t.id === todo.id);
    if (index !== -1) {
      draft.data[index] = todo;
    }
  });
  dispatch(todosApi.util.updateQueryData('getTodoById', todo.id, () => todo));
}

export function applySocketTodoDeleted(
  dispatch: AppDispatch,
  getState: () => RootState,
  id: string,
): void {
  patchAllTodoListQueries(dispatch, getState, (draft) => {
    draft.data = draft.data.filter((t) => t.id !== id);
    draft.total = Math.max(0, draft.total - 1);
  });
  dispatch(todosApi.util.invalidateTags([{ type: 'Todo', id }, 'TodoStats']));
}

export function applySocketTodoToggle(
  dispatch: AppDispatch,
  getState: () => RootState,
  payload: { id: string; completed: boolean },
): void {
  patchAllTodoListQueries(dispatch, getState, (draft) => {
    const todo = draft.data.find((t) => t.id === payload.id);
    if (todo) {
      todo.completed = payload.completed;
    }
  });
  dispatch(
    todosApi.util.updateQueryData('getTodoById', payload.id, (draft) => {
      draft.completed = payload.completed;
    }),
  );
  dispatch(todosApi.util.invalidateTags(['TodoStats']));
}

export function applySocketNotification(
  dispatch: AppDispatch,
  getState: () => RootState,
  notification: Notification,
): void {
  const cachedArgs = notificationsApi.util.selectCachedArgsForQuery(
    getState(),
    'getNotifications',
  );
  for (const args of cachedArgs) {
    dispatch(
      notificationsApi.util.updateQueryData('getNotifications', args, (draft) => {
        if (!draft.data.some((n) => n.id === notification.id)) {
          draft.data.unshift(notification);
          draft.total += 1;
        }
      }),
    );
  }
  dispatch(notificationsApi.util.invalidateTags(['UnreadCount']));
}

export function applySocketPendingInvite(
  dispatch: AppDispatch,
  invite: PendingInvite,
): void {
  dispatch(
    collaborationApi.util.updateQueryData(
      'getPendingInvites',
      undefined,
      (draft) => {
        if (!draft.some((i) => i.todoId === invite.todoId)) {
          draft.push(invite);
        }
      },
    ),
  );
}
