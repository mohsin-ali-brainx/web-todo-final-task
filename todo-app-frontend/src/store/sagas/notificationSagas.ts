import { put, select, takeEvery, takeLatest } from 'redux-saga/effects';
import type { PayloadAction } from '@reduxjs/toolkit';
import { notificationsApi } from '../../api/notificationsEndpoints';
import { callEndpoint, getEndpointError } from '../../api/sagaUtils';
import { PAGINATION } from '../../constants/config';
import type { PaginatedData } from '../../types/api.types';
import type { Notification } from '../../types/notification.types';
import { extractErrorMessage } from '../../utils/errorHandler';
import { notificationActions } from '../slices/notificationSlice';
import type { NotificationState } from '../slices/notificationSlice';
import type { RootState } from '../index';

const selectNotificationSlice = (state: RootState): NotificationState =>
  state.notifications;

function* fetchNotificationsWorker(
  action: PayloadAction<{ page?: number } | undefined>,
): Generator {
  yield put(notificationActions.setFetchLoading(true));
  const notificationState = (yield select(
    selectNotificationSlice,
  )) as NotificationState;
  const page = action.payload?.page ?? notificationState.pagination.page;

  const result = yield* callEndpoint(notificationsApi.endpoints.getNotifications, {
    page,
    limit: PAGINATION.NOTIFICATION_LIMIT,
    unreadOnly: notificationState.filter === 'unread' ? true : undefined,
  });

  if (result.data) {
    const response = result.data as PaginatedData<Notification>;
    if (page > 1) {
      yield put(notificationActions.appendNotifications(response));
    } else {
      yield put(notificationActions.setNotifications(response));
    }
  } else {
    yield put(
      notificationActions.setFetchError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* fetchUnreadCountWorker(): Generator {
  const result = yield* callEndpoint(
    notificationsApi.endpoints.getUnreadCount,
    undefined,
  );
  if (result.data) {
    yield put(
      notificationActions.setUnreadCount(
        (result.data as { count: number }).count,
      ),
    );
  } else {
    yield put(notificationActions.setUnreadCount(0));
  }
}

function* markNotificationReadWorker(
  action: PayloadAction<string>,
): Generator {
  const result = yield* callEndpoint(
    notificationsApi.endpoints.markNotificationRead,
    action.payload,
  );
  if (result.data) {
    yield put(notificationActions.markNotificationRead(action.payload));
  } else {
    yield put(
      notificationActions.setMutationError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* markAllNotificationsReadWorker(): Generator {
  const result = yield* callEndpoint(
    notificationsApi.endpoints.markAllNotificationsRead,
    undefined,
  );
  if (result.data) {
    yield put(notificationActions.markAllRead());
  } else {
    yield put(
      notificationActions.setMutationError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* deleteNotificationWorker(
  action: PayloadAction<string>,
): Generator {
  const result = yield* callEndpoint(
    notificationsApi.endpoints.deleteNotification,
    action.payload,
  );
  if (result.data) {
    yield put(notificationActions.removeNotification(action.payload));
  } else {
    yield put(
      notificationActions.setMutationError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

export function* notificationSagas(): Generator {
  yield takeLatest(
    notificationActions.fetchNotificationsRequest.type,
    fetchNotificationsWorker,
  );
  yield takeLatest(
    notificationActions.setNotificationFilter.type,
    fetchNotificationsWorker,
  );
  yield takeLatest(notificationActions.setNotificationPage.type, function* () {
    yield* fetchNotificationsWorker({
      type: notificationActions.fetchNotificationsRequest.type,
      payload: undefined,
    });
  });
  yield takeLatest(
    notificationActions.fetchUnreadCountRequest.type,
    fetchUnreadCountWorker,
  );
  yield takeEvery(
    notificationActions.markNotificationReadRequest.type,
    markNotificationReadWorker,
  );
  yield takeEvery(
    notificationActions.markAllNotificationsReadRequest.type,
    markAllNotificationsReadWorker,
  );
  yield takeEvery(
    notificationActions.deleteNotificationRequest.type,
    deleteNotificationWorker,
  );
}
