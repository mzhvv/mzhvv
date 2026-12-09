import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Session } from '@entities/session';
import { isUser, type User } from '@entities/user';
import { readStoredSession } from '@shared/lib/storage';
import type { AuthResponse } from '../api/types';

export type AuthStatus = 'authenticated' | 'anonymous';

export interface AuthState {
  user: User | null;
  accessToken: Session['accessToken'] | null;
  refreshToken: Session['refreshToken'] | null;
  status: AuthStatus;
}

const persisted = readStoredSession();
const persistedUser = isUser(persisted?.user) ? persisted.user : null;
const hasStoredSession = Boolean(persisted?.accessToken && persisted.refreshToken && persistedUser);

const initialState: AuthState = {
  user: persistedUser,
  accessToken: persisted?.accessToken ?? null,
  refreshToken: persisted?.refreshToken ?? null,
  status: hasStoredSession ? 'authenticated' : 'anonymous',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    credentialsReceived(state, action: PayloadAction<AuthResponse>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.status = 'authenticated';
    },
    sessionCleared(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.status = 'anonymous';
    },
  },
});

export const { credentialsReceived, sessionCleared } = authSlice.actions;

export const authReducer = authSlice.reducer;

interface StateWithAuth {
  auth: AuthState;
}

export const selectAuth = (state: StateWithAuth): AuthState => state.auth;
export const selectAuthStatus = (state: StateWithAuth): AuthStatus => state.auth.status;
export const selectCurrentUser = (state: StateWithAuth): User | null => state.auth.user;
export const selectAccessToken = (state: StateWithAuth): string | null => state.auth.accessToken;
export const selectRefreshToken = (state: StateWithAuth): string | null => state.auth.refreshToken;
export const selectIsAuthenticated = (state: StateWithAuth): boolean =>
  state.auth.status === 'authenticated' && Boolean(state.auth.accessToken);
export const selectIsAdmin = (state: StateWithAuth): boolean => state.auth.user?.role === 'ADMIN';
