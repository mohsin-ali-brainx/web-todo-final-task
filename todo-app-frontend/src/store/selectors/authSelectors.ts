import type { RootState } from '../index';
import type { AuthState } from '../slices/authSlice';
import type { User } from '../../types/auth.types';

export const selectAuthState = (state: RootState): AuthState => state.auth;

export const selectUser = (state: RootState): User | null => state.auth.user;

export const selectIsAuthenticated = (state: RootState): boolean =>
  state.auth.isAuthenticated;

export const selectAuthLoading = (state: RootState): boolean =>
  state.auth.isLoading;

export const selectLoginState = (state: RootState): AuthState['loginState'] =>
  state.auth.loginState;

export const selectSignupState = (state: RootState): AuthState['signupState'] =>
  state.auth.signupState;

export const selectVerifyState = (state: RootState): AuthState['verifyState'] =>
  state.auth.verifyState;

export const selectForgotState = (state: RootState): AuthState['forgotState'] =>
  state.auth.forgotState;

export const selectResetState = (state: RootState): AuthState['resetState'] =>
  state.auth.resetState;
