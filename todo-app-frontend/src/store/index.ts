import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from '../api/baseApi';
import '../api/authEndpoints';
import '../api/todosEndpoints';
import '../api/categoriesEndpoints';
import '../api/collaborationEndpoints';
import '../api/notificationsEndpoints';
import { setLogoutHandler } from '../api/client';
import authReducer from './slices/authSlice';
import uiReducer from './slices/uiSlice';
import { authActions } from './slices/authSlice';

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

setupListeners(store.dispatch);

setLogoutHandler(() => {
  store.dispatch(authActions.clearAuth());
  store.dispatch(baseApi.util.resetApiState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
