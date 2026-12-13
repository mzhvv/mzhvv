import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { baseApi } from '@shared/api/base-api';
import { writeStoredSession } from '@shared/lib/storage';
import { credentialsReceived, sessionCleared, type SessionState } from './session-slice';

const listenerMiddleware = createListenerMiddleware();

interface StateWithSession {
  session: SessionState;
}

listenerMiddleware.startListening({
  matcher: isAnyOf(credentialsReceived, sessionCleared),
  effect: (_action, api) => {
    const { accessToken, refreshToken, user } = (api.getState() as StateWithSession).session;

    if (accessToken && refreshToken && user) {
      writeStoredSession({ accessToken, refreshToken, user });
      return;
    }

    writeStoredSession(null);
    api.dispatch(baseApi.util.resetApiState());
  },
});

export const sessionPersistenceMiddleware = listenerMiddleware;
