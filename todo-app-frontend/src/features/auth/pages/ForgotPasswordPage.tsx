import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { ROUTES } from '../../../constants/routes';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectForgotState } from '../../../store/selectors/authSelectors';
import { authActions } from '../../../store/slices/authSlice';

const forgotSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export const ForgotPasswordPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { loading, success } = useAppSelector(selectForgotState);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = (data: ForgotFormData): void => {
    dispatch(authActions.forgotPasswordRequest(data));
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-page__success">
          If this email exists, you&apos;ll receive a reset link
        </div>
        <p className="auth-page__footer">
          <Link to={ROUTES.LOGIN}>Back to login</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <h2 className="auth-page__title">Forgot password</h2>
      <p className="auth-page__subtitle">
        Enter your email and we&apos;ll send you a reset link
      </p>

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" fullWidth loading={loading}>
          Send reset link
        </Button>
      </form>

      <p className="auth-page__footer">
        <Link to={ROUTES.LOGIN}>Back to login</Link>
      </p>
    </div>
  );
};
