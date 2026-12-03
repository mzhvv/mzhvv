import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useLogoutMutation } from '@app/api';
import { useAppDispatch } from '@app/hooks';
import { sessionCleared } from '@entities/session';

/** Revokes the backend session and clears local state even if the request fails. */
export function useSignOut() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [logout, { isLoading }] = useLogoutMutation();

  const signOut = useCallback(async () => {
    try {
      await logout().unwrap();
    } catch {
      // Token can already be expired; local cleanup still has to happen.
    } finally {
      dispatch(sessionCleared());
      navigate('/login', { replace: true });
    }
  }, [dispatch, logout, navigate]);

  return { signOut, isPending: isLoading };
}
