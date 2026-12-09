import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useLogoutMutation } from '@features/auth/api';
import { sessionCleared } from '@features/auth/model';
import { useAppDispatch } from '@shared/lib/redux/hooks';

/** Revokes the backend session and clears local state even if the request fails. */
export function useSignOut() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [logout, { isLoading }] = useLogoutMutation();

  const signOut = useCallback(() => {
    // Clear the local session immediately: logout must not depend on a slow
    // or unreachable backend. The server-side revocation is best-effort.
    void logout()
      .unwrap()
      .catch(() => {
        // The token may already be expired or the API may be down.
      });

    dispatch(sessionCleared());
    navigate('/quick-login', { replace: true });
  }, [dispatch, logout, navigate]);

  return { signOut, isPending: isLoading };
}
