import { createAsyncThunk } from '@reduxjs/toolkit';
import type { User } from '@entities/user';
import { sessionApi } from '../../api/session-api';
import {
  credentialsReceived,
  restoreStarted,
  sessionCleared,
  userLoaded,
  type SessionState,
} from './session-slice';

interface SessionThunkState {
  session: SessionState;
}

/**
 * Session lifecycle: validate the stored access token, otherwise exchange the
 * refresh token, otherwise clear the session. UI providers only dispatch this.
 */
export const fetchSession = createAsyncThunk<User | null, void, { state: SessionThunkState }>(
  'session/fetch',
  async (_, { dispatch, getState }) => {
    const { accessToken, refreshToken } = getState().session;

    dispatch(restoreStarted());

    if (!accessToken && !refreshToken) {
      dispatch(sessionCleared());
      return null;
    }

    try {
      if (accessToken) {
        const user = await dispatch(sessionApi.endpoints.me.initiate()).unwrap();
        dispatch(userLoaded(user));
        return user;
      }

      if (refreshToken) {
        const result = await dispatch(
          sessionApi.endpoints.refresh.initiate({ refreshToken }),
        ).unwrap();
        dispatch(credentialsReceived(result));
        return result.user;
      }

      dispatch(sessionCleared());
      return null;
    } catch {
      dispatch(sessionCleared());
      return null;
    }
  },
);
