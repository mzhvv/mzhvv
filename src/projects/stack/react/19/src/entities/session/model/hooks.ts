import { useAppSelector } from '@shared/lib/redux/hooks';
import {
  selectCurrentUser,
  selectIsAdmin,
  selectIsAuthenticated,
  selectSession,
} from './selectors';

export function useSession() {
  return useAppSelector(selectSession);
}

export function useCurrentUser() {
  return useAppSelector(selectCurrentUser);
}

export function useIsAuthenticated() {
  return useAppSelector(selectIsAuthenticated);
}

export function useIsAdmin() {
  return useAppSelector(selectIsAdmin);
}
