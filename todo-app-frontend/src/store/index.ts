import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import createSagaMiddleware from 'redux-saga';
import { baseApi } from '../api/baseApi';
import '../api/authEndpoints';
import '../api/todosEndpoints';
import '../api/categoriesEndpoints';
import '../api/collaborationEndpoints';
import '../api/notificationsEndpoints';
import { setLogoutHandler } from '../api/client';
import authReducer from './slices/authSlice';
import todoReducer from './slices/todoSlice';
import categoryReducer from './slices/categorySlice';
import collaborationReducer from './slices/collaborationSlice';
import notificationReducer from './slices/notificationSlice';
import uiReducer from './slices/uiSlice';
import { rootSaga } from './sagas/rootSaga';
import { authActions } from './slices/authSlice';

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    todos: todoReducer,
    categories: categoryReducer,
    collaboration: collaborationReducer,
    notifications: notificationReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(baseApi.middleware)
      .concat(sagaMiddleware),
});

setupListeners(store.dispatch);

setLogoutHandler(() => {
  store.dispatch(authActions.logoutRequest());
});

sagaMiddleware.run(rootSaga);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
