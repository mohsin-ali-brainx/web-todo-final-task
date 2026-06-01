import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { LoadingPage } from './components/LoadingPage';
import { ToastProvider } from './components/providers/ToastProvider';
import { AuthLayout } from './components/layout/AuthLayout';
import { ROUTES } from './constants/routes';
import { ProtectedRoute } from './pages/auth/components/ProtectedRoute';
import { PublicRoute } from './pages/auth/components/PublicRoute';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { SignupPage } from './pages/auth/SignupPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { PendingInvites } from './pages/collaboration/PendingInvites';
import { NotFoundPage } from './pages/errors/NotFoundPage';
import { NotificationList } from './pages/notifications/NotificationList';
import { TodoDetailPage } from './pages/todos/TodoDetailPage';
import { CategoriesPage } from './pages/categories/CategoriesPage';
import { TodosPage } from './pages/todos/TodosPage';
import { useAuthSession } from './hooks/useAuthSession';
import { useAppSelector } from './store/hooks';
import {
  selectAuthLoading,
  selectIsAuthenticated,
} from './store/selectors/authSelectors';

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
  useAuthSession();
  const isLoading = useAppSelector(selectAuthLoading);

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
