import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  ForgotPasswordPayload,
  LoginPayload,
  ResendVerificationPayload,
  ResetPasswordPayload,
  SignupPayload,
  User,
  VerifyEmailPayload,
} from '../../types/auth.types';

interface AsyncState {
  loading: boolean;
  error: string | null;
}

interface VerifyState extends AsyncState {
  success: boolean;
}

interface ForgotState extends AsyncState {
  success: boolean;
}

interface ResetState extends AsyncState {
  success: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginState: AsyncState;
  signupState: AsyncState;
  verifyState: VerifyState;
  forgotState: ForgotState;
  resetState: ResetState;
}

const initialAsyncState: AsyncState = { loading: false, error: null };

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  loginState: { ...initialAsyncState },
  signupState: { ...initialAsyncState },
  verifyState: { ...initialAsyncState, success: false },
  forgotState: { ...initialAsyncState, success: false },
  resetState: { ...initialAsyncState, success: false },
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    restoreSessionRequest: () => {},
    loginRequest: (_state, _action: PayloadAction<LoginPayload>) => {},
    signupRequest: (_state, _action: PayloadAction<SignupPayload>) => {},
    verifyEmailRequest: (
      _state,
      _action: PayloadAction<VerifyEmailPayload>,
    ) => {},
    resendVerificationRequest: (
      _state,
      _action: PayloadAction<ResendVerificationPayload>,
    ) => {},
    forgotPasswordRequest: (
      _state,
      _action: PayloadAction<ForgotPasswordPayload>,
    ) => {},
    resetPasswordRequest: (
      _state,
      _action: PayloadAction<ResetPasswordPayload>,
    ) => {},
    logoutRequest: () => {},

    setSessionLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setLoginLoading: (state, action: PayloadAction<boolean>) => {
      state.loginState.loading = action.payload;
      if (action.payload) {
        state.loginState.error = null;
      }
    },
    setLoginError: (state, action: PayloadAction<string>) => {
      state.loginState.loading = false;
      state.loginState.error = action.payload;
    },
    setSignupLoading: (state, action: PayloadAction<boolean>) => {
      state.signupState.loading = action.payload;
      if (action.payload) {
        state.signupState.error = null;
      }
    },
    setSignupError: (state, action: PayloadAction<string>) => {
      state.signupState.loading = false;
      state.signupState.error = action.payload;
    },
    setSignupSuccess: (state) => {
      state.signupState.loading = false;
      state.signupState.error = null;
    },
    setVerifyLoading: (state, action: PayloadAction<boolean>) => {
      state.verifyState.loading = action.payload;
      if (action.payload && !state.verifyState.success) {
        state.verifyState.error = null;
      }
    },
    setVerifySuccess: (state) => {
      state.verifyState.loading = false;
      state.verifyState.success = true;
      state.verifyState.error = null;
    },
    setVerifyError: (state, action: PayloadAction<string>) => {
      state.verifyState.loading = false;
      state.verifyState.success = false;
      state.verifyState.error = action.payload;
    },
    setForgotLoading: (state, action: PayloadAction<boolean>) => {
      state.forgotState.loading = action.payload;
      if (action.payload) {
        state.forgotState.error = null;
        state.forgotState.success = false;
      }
    },
    setForgotSuccess: (state) => {
      state.forgotState.loading = false;
      state.forgotState.success = true;
      state.forgotState.error = null;
    },
    setForgotError: (state, action: PayloadAction<string>) => {
      state.forgotState.loading = false;
      state.forgotState.success = false;
      state.forgotState.error = action.payload;
    },
    setResetLoading: (state, action: PayloadAction<boolean>) => {
      state.resetState.loading = action.payload;
      if (action.payload) {
        state.resetState.error = null;
        state.resetState.success = false;
      }
    },
    setResetSuccess: (state) => {
      state.resetState.loading = false;
      state.resetState.success = true;
      state.resetState.error = null;
    },
    setResetError: (state, action: PayloadAction<string>) => {
      state.resetState.loading = false;
      state.resetState.success = false;
      state.resetState.error = action.payload;
    },
    setAuthSuccess: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.loginState.loading = false;
      state.loginState.error = null;
    },
    clearAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.loginState = { ...initialAsyncState };
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
    },
  },
});

export const authActions = authSlice.actions;
export default authSlice.reducer;
