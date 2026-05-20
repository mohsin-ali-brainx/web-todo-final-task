import { all, fork } from 'redux-saga/effects';
import { authSagas } from './authSagas';
import { todoSagas } from './todoSagas';
import { categorySagas } from './categorySagas';
import { collaborationSagas } from './collaborationSagas';
import { notificationSagas } from './notificationSagas';

export function* rootSaga(): Generator {
  yield all([
    fork(authSagas),
    fork(todoSagas),
    fork(categorySagas),
    fork(collaborationSagas),
    fork(notificationSagas),
  ]);
}
