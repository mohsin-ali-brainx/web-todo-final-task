import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  useResendVerificationMutation,
  useVerifyEmailMutation,
} from '../../api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { ROUTES } from '../../constants/routes';
import { extractErrorMessage } from '../../utils/errorHandler';
import {
  clearVerifyAttempt,
  getVerifyAttemptStatus,
  markVerifyComplete,
  markVerifyInFlight,
} from '../../utils/emailVerification';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const [verifyEmail, verifyState] = useVerifyEmailMutation();
  const [resendVerification, resendState] = useResendVerificationMutation();
  const [resendEmail, setResendEmail] = useState('');
  const [verifySuccess, setVerifySuccess] = useState(false);

  const loading = verifyState.isLoading || resendState.isLoading;
  const error = verifyState.error
    ? extractErrorMessage(verifyState.error)
    : resendState.error
      ? extractErrorMessage(resendState.error)
      : null;
  const success = verifySuccess || resendState.isSuccess;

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
    void verifyEmail({ token }).then((result) => {
      if ('data' in result && result.data) {
        setVerifySuccess(true);
        markVerifyComplete(token);
      } else if ('error' in result) {
        clearVerifyAttempt(token);
      }
    });
  }, [token, verifyEmail]);

  useEffect(() => {
    if (verifyState.error && token) {
      clearVerifyAttempt(token);
    }
  }, [verifyState.error, token]);

  const handleResend = (): void => {
    if (resendEmail) {
      if (token) {
        clearVerifyAttempt(token);
      }
      void resendVerification({ email: resendEmail });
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
