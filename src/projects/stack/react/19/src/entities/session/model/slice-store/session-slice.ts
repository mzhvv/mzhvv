import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { isUser, type User } from '@entities/user';
import { readStoredSession } from '@shared/lib/storage';
import type { AuthResponse } from '../../api/types';
import type { Session } from '../types';

export type SessionStatus = 'idle' | 'restoring' | 'authenticated' | 'anonymous';

export interface SessionState {
  user: User | null;
  accessToken: Session['accessToken'] | null;
  refreshToken: Session['refreshToken'] | null;
  status: SessionStatus;
}

const persisted = readStoredSession();
const persistedUser = isUser(persisted?.user) ? persisted.user : null;

const initialState: SessionState = {
  user: persistedUser,
  accessToken: persisted?.accessToken ?? null,
  refreshToken: persisted?.refreshToken ?? null,
  status: 'idle',
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    credentialsReceived(state, action: PayloadAction<AuthResponse>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.status = 'authenticated';
    },
    userLoaded(state, action: PayloadAction<User>) {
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
  sessionSlice.actions;

export const sessionReducer = sessionSlice.reducer;
