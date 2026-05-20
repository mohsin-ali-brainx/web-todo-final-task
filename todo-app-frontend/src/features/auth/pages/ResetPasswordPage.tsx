import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { ROUTES } from '../../../constants/routes';
import {
  passwordFieldSchema,
  passwordsMatchMessage,
  passwordsMatchRefinement,
} from '../../../utils/passwordSchema';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectResetState } from '../../../store/selectors/authSelectors';
import { authActions } from '../../../store/slices/authSlice';

const resetSchema = z
  .object({
    password: passwordFieldSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine(passwordsMatchRefinement, {
    message: passwordsMatchMessage,
    path: ['confirmPassword'],
  });

type ResetFormData = z.infer<typeof resetSchema>;

export const ResetPasswordPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const { loading, error, success } = useAppSelector(selectResetState);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  });

  useEffect(() => {
    if (success) {
      navigate(ROUTES.LOGIN, {
        replace: true,
        state: { message: 'Password reset successfully. Please sign in.' },
      });
    }
  }, [success, navigate]);

  const onSubmit = (data: ResetFormData): void => {
    dispatch(
      authActions.resetPasswordRequest({
        token,
        password: data.password,
        confirmPassword: data.confirmPassword,
      }),
    );
  };

  if (!token) {
    return (
      <div className="auth-page">
        <p className="auth-page__error">Invalid reset link.</p>
        <Link to={ROUTES.FORGOT_PASSWORD}>Request a new link</Link>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <h2 className="auth-page__title">Reset password</h2>
      <p className="auth-page__subtitle">Enter your new password</p>

      {error && <div className="auth-page__error">{error}</div>}

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" fullWidth loading={loading}>
          Reset password
        </Button>
      </form>

      <p className="auth-page__footer">
        <Link to={ROUTES.LOGIN}>Back to login</Link>
      </p>
    </div>
  );
};
