import { put, select, takeLatest } from 'redux-saga/effects';
import type { PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../../api/authEndpoints';
import { callEndpoint, getEndpointError } from '../../api/sagaUtils';
import type {
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  ResendVerificationPayload,
  ResetPasswordPayload,
  SignupPayload,
  User,
  VerifyEmailPayload,
} from '../../types/auth.types';
import { extractErrorMessage } from '../../utils/errorHandler';
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '../../utils/tokenStorage';
import { selectVerifyState } from '../selectors/authSelectors';
import { authActions } from '../slices/authSlice';

function* restoreSessionWorker(): Generator {
  yield put(authActions.setSessionLoading(true));
  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();

  if (!accessToken || !refreshToken) {
    yield put(authActions.clearAuth());
    return;
  }

  try {
    const result = yield* callEndpoint(authApi.endpoints.getMe, undefined);
    if (result.data) {
      yield put(authActions.setUser(result.data as User));
    } else {
      clearTokens();
      yield put(authActions.clearAuth());
    }
  } catch {
    clearTokens();
    yield put(authActions.clearAuth());
  }
}

function* loginWorker(
  action: PayloadAction<LoginPayload>,
): Generator {
  yield put(authActions.setLoginLoading(true));
  const result = yield* callEndpoint(authApi.endpoints.login, action.payload);
  if (result.data) {
    const response = result.data as AuthResponse;
    setTokens(response.accessToken, response.refreshToken);
    yield put(authActions.setAuthSuccess(response.user));
  } else {
    yield put(
      authActions.setLoginError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* signupWorker(
  action: PayloadAction<SignupPayload>,
): Generator {
  yield put(authActions.setSignupLoading(true));
  const result = yield* callEndpoint(authApi.endpoints.signup, action.payload);
  if (result.data) {
    clearTokens();
    yield put(authActions.setSignupSuccess());
  } else {
    yield put(
      authActions.setSignupError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* verifyEmailWorker(
  action: PayloadAction<VerifyEmailPayload>,
): Generator {
  const existing = (yield select(selectVerifyState)) as ReturnType<
    typeof selectVerifyState
  >;
  if (existing.success) {
    return;
  }

  yield put(authActions.setVerifyLoading(true));
  const result = yield* callEndpoint(
    authApi.endpoints.verifyEmail,
    action.payload,
  );
  if (result.data) {
    yield put(authActions.setVerifySuccess());
  } else {
    const current = (yield select(selectVerifyState)) as ReturnType<
      typeof selectVerifyState
    >;
    if (!current.success) {
      yield put(
        authActions.setVerifyError(
          extractErrorMessage(getEndpointError(result)),
        ),
      );
    }
  }
}

function* resendVerificationWorker(
  action: PayloadAction<ResendVerificationPayload>,
): Generator {
  yield put(authActions.setVerifyLoading(true));
  const result = yield* callEndpoint(
    authApi.endpoints.resendVerification,
    action.payload,
  );
  if (result.data) {
    yield put(authActions.setVerifySuccess());
  } else {
    yield put(
      authActions.setVerifyError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* forgotPasswordWorker(
  action: PayloadAction<ForgotPasswordPayload>,
): Generator {
  yield put(authActions.setForgotLoading(true));
  const result = yield* callEndpoint(
    authApi.endpoints.forgotPassword,
    action.payload,
  );
  if (result.data) {
    yield put(authActions.setForgotSuccess());
  } else {
    yield put(authActions.setForgotSuccess());
  }
}

function* resetPasswordWorker(
  action: PayloadAction<ResetPasswordPayload>,
): Generator {
  yield put(authActions.setResetLoading(true));
  const result = yield* callEndpoint(
    authApi.endpoints.resetPassword,
    action.payload,
  );
  if (result.data) {
    yield put(authActions.setResetSuccess());
  } else {
    yield put(
      authActions.setResetError(
        extractErrorMessage(getEndpointError(result)),
      ),
    );
  }
}

function* logoutWorker(): Generator {
  clearTokens();
  yield put(authActions.clearAuth());
}

export function* authSagas(): Generator {
  yield takeLatest(authActions.restoreSessionRequest.type, restoreSessionWorker);
  yield takeLatest(authActions.loginRequest.type, loginWorker);
  yield takeLatest(authActions.signupRequest.type, signupWorker);
  yield takeLatest(authActions.verifyEmailRequest.type, verifyEmailWorker);
  yield takeLatest(
    authActions.resendVerificationRequest.type,
    resendVerificationWorker,
  );
  yield takeLatest(authActions.forgotPasswordRequest.type, forgotPasswordWorker);
  yield takeLatest(authActions.resetPasswordRequest.type, resetPasswordWorker);
  yield takeLatest(authActions.logoutRequest.type, logoutWorker);
}
