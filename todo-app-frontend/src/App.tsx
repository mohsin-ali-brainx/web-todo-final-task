import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { LoadingPage } from './components/LoadingPage';
import { ToastProvider } from './components/providers/ToastProvider';
import { AuthLayout } from './components/layout/AuthLayout';
import { ROUTES } from './constants/routes';
import { ProtectedRoute } from './features/auth/components/ProtectedRoute';
import { PublicRoute } from './features/auth/components/PublicRoute';
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage';
import { LoginPage } from './features/auth/pages/LoginPage';
import { ResetPasswordPage } from './features/auth/pages/ResetPasswordPage';
import { SignupPage } from './features/auth/pages/SignupPage';
import { VerifyEmailPage } from './features/auth/pages/VerifyEmailPage';
import { PendingInvites } from './features/collaboration/components/PendingInvites';
import { NotFoundPage } from './features/errors/pages/NotFoundPage';
import { NotificationList } from './features/notifications/components/NotificationList';
import { TodoDetailPage } from './features/todos/pages/TodoDetailPage';
import { CategoriesPage } from './features/categories/pages/CategoriesPage';
import { TodosPage } from './features/todos/pages/TodosPage';
import { useAppDispatch, useAppSelector } from './store/hooks';
import {
  selectAuthLoading,
  selectIsAuthenticated,
} from './store/selectors/authSelectors';
import { authActions } from './store/slices/authSlice';

function RootRedirect(): React.ReactElement {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return (
    <Navigate to={isAuthenticated ? ROUTES.TODOS : ROUTES.LOGIN} replace />
  );
}

function AppRoutes(): React.ReactElement {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<RootRedirect />} />

      <Route element={<PublicRoute />}>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.SIGNUP} element={<SignupPage />} />
          <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path={ROUTES.TODOS} element={<TodosPage />} />
          <Route path={ROUTES.CATEGORIES} element={<CategoriesPage />} />
          <Route path={ROUTES.TODO_DETAIL} element={<TodoDetailPage />} />
          <Route
            path={ROUTES.COLLABORATION_PENDING}
            element={<PendingInvites />}
          />
          <Route path={ROUTES.NOTIFICATIONS} element={<NotificationList />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function App(): React.ReactElement {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector(selectAuthLoading);

  useEffect(() => {
    dispatch(authActions.restoreSessionRequest());
  }, [dispatch]);

  if (isLoading) {
    return <LoadingPage />;
  }

  return (
    <BrowserRouter>
      <AppRoutes />
      <ToastProvider />
    </BrowserRouter>
  );
}

export default App;
