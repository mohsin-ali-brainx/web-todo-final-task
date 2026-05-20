import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { ROUTES } from '../../../constants/routes';
import { useAuth } from '../../../hooks/useAuth';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginLocationState {
  from?: { pathname: string };
  message?: string;
}

function parseLoginLocationState(state: unknown): LoginLocationState {
  if (typeof state !== 'object' || state === null) {
    return {};
  }
  const record = state as Record<string, unknown>;
  const from =
    typeof record.from === 'object' &&
    record.from !== null &&
    typeof (record.from as Record<string, unknown>).pathname === 'string'
      ? { pathname: (record.from as { pathname: string }).pathname }
      : undefined;
  const message = typeof record.message === 'string' ? record.message : undefined;
  return { from, message };
}

export const LoginPage: React.FC = () => {
  const { login, loginState, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = loginState;

  const locationState = parseLoginLocationState(location.state);
  const from = locationState.from?.pathname ?? ROUTES.TODOS;
  const successMessage = locationState.message;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData): void => {
    login(data);
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  return (
    <div className="auth-page">
      <h2 className="auth-page__title">Welcome back</h2>
      <p className="auth-page__subtitle">Sign in to your account</p>

      {successMessage && (
        <div className="auth-page__success">{successMessage}</div>
      )}
      {error && <div className="auth-page__error">{error}</div>}

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" fullWidth loading={loading}>
          Sign in
        </Button>
      </form>

      <p className="auth-page__footer">
        Don&apos;t have an account?{' '}
        <Link to={ROUTES.SIGNUP}>Sign up</Link>
      </p>
      <p className="auth-page__footer">
        <Link to={ROUTES.FORGOT_PASSWORD}>Forgot password?</Link>
      </p>
    </div>
  );
};
