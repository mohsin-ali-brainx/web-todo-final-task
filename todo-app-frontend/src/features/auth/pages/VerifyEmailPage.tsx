import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Spinner } from '../../../components/ui/Spinner';
import { ROUTES } from '../../../constants/routes';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectVerifyState } from '../../../store/selectors/authSelectors';
import { authActions } from '../../../store/slices/authSlice';
import {
  clearVerifyAttempt,
  getVerifyAttemptStatus,
  markVerifyComplete,
  markVerifyInFlight,
} from '../../../utils/emailVerification';

export const VerifyEmailPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const { loading, error, success } = useAppSelector(selectVerifyState);
  const [resendEmail, setResendEmail] = useState('');
  const alreadyVerified =
    success || (token ? getVerifyAttemptStatus(token) === 'done' : false);

  useEffect(() => {
    if (!token) {
      return;
    }

    const status = getVerifyAttemptStatus(token);
    if (status === 'done' || status === 'in-flight') {
      return;
    }

    markVerifyInFlight(token);
    dispatch(authActions.verifyEmailRequest({ token }));
  }, [token, dispatch]);

  useEffect(() => {
    if (success && token) {
      markVerifyComplete(token);
    }
  }, [success, token]);

  useEffect(() => {
    if (error && token) {
      clearVerifyAttempt(token);
    }
  }, [error, token]);

  const handleResend = (): void => {
    if (resendEmail) {
      if (token) {
        clearVerifyAttempt(token);
      }
      dispatch(authActions.resendVerificationRequest({ email: resendEmail }));
    }
  };

  if (!token) {
    return (
      <div className="auth-page">
        <p className="auth-page__error">Invalid verification link.</p>
        <Link to={ROUTES.LOGIN}>Go to login</Link>
      </div>
    );
  }

  if (loading && !alreadyVerified) {
    return (
      <div className="auth-page auth-page--center">
        <Spinner size="lg" />
        <p>Verifying your email...</p>
      </div>
    );
  }

  if (alreadyVerified) {
    return (
      <div className="auth-page">
        <div className="auth-page__success">Email verified! Go to login</div>
        <Link to={ROUTES.LOGIN}>
          <Button fullWidth>Go to login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <p className="auth-page__error">
        {error ?? 'Link expired. Resend?'}
      </p>
      <div className="auth-form">
        <Input
          label="Email"
          type="email"
          value={resendEmail}
          onChange={(e) => setResendEmail(e.target.value)}
          placeholder="Enter your email"
        />
        <Button onClick={handleResend} fullWidth loading={loading}>
          Resend verification email
        </Button>
      </div>
      <p className="auth-page__footer">
        <Link to={ROUTES.LOGIN}>Back to login</Link>
      </p>
    </div>
  );
};
