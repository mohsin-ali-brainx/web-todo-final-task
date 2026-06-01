import { useLoginMutation } from '../api';
import { baseApi } from '../api/baseApi';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectAuthLoading,
  selectIsAuthenticated,
  selectUser,
} from '../store/selectors/authSelectors';
import { authActions } from '../store/slices/authSlice';
import type { LoginPayload } from '../types/auth.types';
import { extractErrorMessage } from '../utils/errorHandler';
import { clearTokens, setTokens } from '../utils/tokenStorage';

export function useAuth(): {
  user: ReturnType<typeof selectUser>;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginState: { loading: boolean; error: string | null };
  login: (payload: LoginPayload) => void;
  logout: () => void;
} {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectAuthLoading);
  const [loginMutation, loginMutationState] = useLoginMutation();

  return {
    user,
    isAuthenticated,
    isLoading,
    loginState: {
      loading: loginMutationState.isLoading,
      error: loginMutationState.error
        ? extractErrorMessage(loginMutationState.error)
        : null,
    },
    login: (payload: LoginPayload) => {
      void (async () => {
        try {
          const response = await loginMutation(payload).unwrap();
          setTokens(response.accessToken, response.refreshToken);
          dispatch(authActions.setUser(response.user));
        } catch {
          /* error exposed via loginMutationState */
        }
      })();
    },
    logout: () => {
      clearTokens();
      dispatch(authActions.clearAuth());
      dispatch(baseApi.util.resetApiState());
    },
  };
}
