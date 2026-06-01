import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { useSignupMutation } from '../../api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { VALIDATION } from '../../constants/config';
import { ROUTES } from '../../constants/routes';
import {
  passwordFieldSchema,
  passwordsMatchMessage,
  passwordsMatchRefinement,
} from '../../utils/passwordSchema';
import { clearTokens } from '../../utils/tokenStorage';
import { extractErrorMessage } from '../../utils/errorHandler';

const signupSchema = z
  .object({
    name: z
      .string()
      .min(VALIDATION.NAME_MIN, `Name must be at least ${VALIDATION.NAME_MIN} characters`),
    email: z.string().email('Invalid email address'),
    password: passwordFieldSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine(passwordsMatchRefinement, {
    message: passwordsMatchMessage,
    path: ['confirmPassword'],
  });

type SignupFormData = z.infer<typeof signupSchema>;

export const SignupPage: React.FC = () => {
  const [signup, signupState] = useSignupMutation();
  const wasLoading = useRef(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const loading = signupState.isLoading;
  const error = signupState.error
    ? extractErrorMessage(signupState.error)
    : null;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  useEffect(() => {
    if (wasLoading.current && !loading && !error) {
      setShowSuccess(true);
    }
    wasLoading.current = loading;
  }, [loading, error]);

  const onSubmit = (data: SignupFormData): void => {
    setShowSuccess(false);
    void signup({
      name: data.name,
      email: data.email,
      password: data.password,
      confirmPassword: data.confirmPassword,
    }).then((result) => {
      if ('data' in result && result.data) {
        clearTokens();
      }
    });
  };

  if (showSuccess) {
    return (
      <div className="auth-page">
        <div className="auth-page__success">
          Account created! Check your email to verify.
        </div>
        <p className="auth-page__footer">
          <Link to={ROUTES.LOGIN}>Go to login</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <h2 className="auth-page__title">Create account</h2>
      <p className="auth-page__subtitle">Start collaborating on todos</p>

      {error && <div className="auth-page__error">{error}</div>}

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Name"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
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
          Create account
        </Button>
      </form>

      <p className="auth-page__footer">
        Already have an account? <Link to={ROUTES.LOGIN}>Sign in</Link>
      </p>
    </div>
  );
};
