import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectAuthLoading,
  selectIsAuthenticated,
  selectLoginState,
  selectUser,
} from '../store/selectors/authSelectors';
import { authActions } from '../store/slices/authSlice';
import type { LoginPayload } from '../types/auth.types';

export function useAuth(): {
  user: ReturnType<typeof selectUser>;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginState: ReturnType<typeof selectLoginState>;
  login: (payload: LoginPayload) => void;
  logout: () => void;
} {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectAuthLoading);
  const loginState = useAppSelector(selectLoginState);

  return {
    user,
    isAuthenticated,
    isLoading,
    loginState,
    login: (payload: LoginPayload) => {
      dispatch(authActions.loginRequest(payload));
    },
    logout: () => {
      dispatch(authActions.logoutRequest());
    },
  };
}
