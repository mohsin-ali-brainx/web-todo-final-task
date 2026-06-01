import { useEffect } from 'react';
import { useLazyGetMeQuery } from '../api';
import { useAppDispatch } from '../store/hooks';
import { authActions } from '../store/slices/authSlice';
import { clearTokens, getAccessToken, getRefreshToken } from '../utils/tokenStorage';

export function useAuthSession(): void {
  const dispatch = useAppDispatch();
  const [triggerGetMe] = useLazyGetMeQuery();

  useEffect(() => {
    const restore = async (): Promise<void> => {
      dispatch(authActions.setSessionLoading(true));
      const accessToken = getAccessToken();
      const refreshToken = getRefreshToken();

      if (!accessToken || !refreshToken) {
        dispatch(authActions.clearAuth());
        return;
      }

      try {
        const user = await triggerGetMe().unwrap();
        dispatch(authActions.setUser(user));
      } catch {
        clearTokens();
        dispatch(authActions.clearAuth());
      }
    };

    void restore();
  }, [dispatch, triggerGetMe]);
}
