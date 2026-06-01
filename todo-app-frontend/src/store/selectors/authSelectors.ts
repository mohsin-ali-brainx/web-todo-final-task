import type { RootState } from '../index';
import type { AuthState } from '../slices/authSlice';
import type { User } from '../../types/auth.types';

export const selectAuthState = (state: RootState): AuthState => state.auth;

export const selectUser = (state: RootState): User | null => state.auth.user;

export const selectIsAuthenticated = (state: RootState): boolean =>
  state.auth.isAuthenticated;

export const selectAuthLoading = (state: RootState): boolean =>
  state.auth.isLoading;
