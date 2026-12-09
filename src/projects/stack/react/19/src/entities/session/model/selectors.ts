import type { User } from '@entities/user';
import type { SessionState, SessionStatus } from './session-slice';

interface StateWithSession {
  session: SessionState;
}

export const selectSession = (state: StateWithSession): SessionState => state.session;
export const selectSessionStatus = (state: StateWithSession): SessionStatus =>
  state.session.status;
export const selectCurrentUser = (state: StateWithSession): User | null => state.session.user;
export const selectAccessToken = (state: StateWithSession): string | null =>
  state.session.accessToken;
export const selectRefreshToken = (state: StateWithSession): string | null =>
  state.session.refreshToken;
export const selectIsAuthenticated = (state: StateWithSession): boolean =>
  state.session.status === 'authenticated' && Boolean(state.session.accessToken);
export const selectIsAdmin = (state: StateWithSession): boolean =>
  state.session.user?.role === 'ADMIN';
