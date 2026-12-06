import { useEffect, useRef, type ReactNode } from 'react';
import { useLazyMeQuery, useRefreshMutation } from '@app/api';
import { useAppDispatch, useAppSelector } from '@app/hooks';
import {
  credentialsReceived,
  restoreStarted,
  sessionCleared,
  userLoaded,
} from '@entities/auth/session';

/**
 * Restores the persisted session once per app load:
 * 1. access token -> GET /auth/me (the base query refreshes it on 401);
 * 2. otherwise refresh token -> POST /auth/refresh;
 * 3. otherwise anonymous.
 */
export function SessionBootstrap({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { accessToken, refreshToken, status } = useAppSelector((state) => state.auth);
  const [getMe] = useLazyMeQuery();
  const [refresh] = useRefreshMutation();
  const started = useRef(false);

  useEffect(() => {
    if (started.current || status !== 'idle') {
      return;
    }

    started.current = true;
    dispatch(restoreStarted());

    void (async () => {
      try {
        if (accessToken) {
          const user = await getMe().unwrap();
          dispatch(userLoaded(user));
          return;
        }

        if (refreshToken) {
          const result = await refresh({ refreshToken }).unwrap();
          dispatch(credentialsReceived(result));
          return;
        }

        dispatch(sessionCleared());
      } catch {
        dispatch(sessionCleared());
      }
    })();
  }, [accessToken, dispatch, getMe, refresh, refreshToken, status]);

  return <>{children}</>;
}
