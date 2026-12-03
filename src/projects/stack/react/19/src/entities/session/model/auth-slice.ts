import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthResponse, AuthUser } from '@shared/api/types';
import { readStoredSession } from '@shared/lib/storage';

export type AuthStatus = 'idle' | 'restoring' | 'authenticated' | 'anonymous';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  status: AuthStatus;
}

const persisted = readStoredSession();

const initialState: AuthState = {
  user: null,
  accessToken: persisted?.accessToken ?? null,
  refreshToken: persisted?.refreshToken ?? null,
  status: 'idle',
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
    userLoaded(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.status = 'authenticated';
    },
    restoreStarted(state) {
      if (state.status === 'idle') {
        state.status = 'restoring';
      }
    },
    sessionCleared(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.status = 'anonymous';
    },
  },
});

export const { credentialsReceived, userLoaded, restoreStarted, sessionCleared } =
  authSlice.actions;

export const authReducer = authSlice.reducer;

interface StateWithAuth {
  auth: AuthState;
}

export const selectAuth = (state: StateWithAuth): AuthState => state.auth;

export const selectAuthStatus = (state: StateWithAuth): AuthStatus => state.auth.status;

export const selectCurrentUser = (state: StateWithAuth): AuthUser | null => state.auth.user;

export const selectAccessToken = (state: StateWithAuth): string | null => state.auth.accessToken;

export const selectRefreshToken = (state: StateWithAuth): string | null => state.auth.refreshToken;

export const selectIsAuthenticated = (state: StateWithAuth): boolean =>
  state.auth.status === 'authenticated' && Boolean(state.auth.accessToken);

export const selectIsAdmin = (state: StateWithAuth): boolean => state.auth.user?.role === 'ADMIN';
