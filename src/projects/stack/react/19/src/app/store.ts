import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import { baseApi } from '@app/api/base-api';
import {
  authReducer,
  credentialsReceived,
  sessionCleared,
  type AuthState,
} from '@entities/auth/session/model/auth-slice';
import { writeStoredSession } from '@shared/lib/storage';

const listenerMiddleware = createListenerMiddleware();

interface StateWithAuth {
  auth: AuthState;
}

listenerMiddleware.startListening({
  matcher: isAnyOf(credentialsReceived, sessionCleared),
  effect: (_action, api) => {
    const { accessToken, refreshToken } = (api.getState() as StateWithAuth).auth;

    if (accessToken && refreshToken) {
      writeStoredSession({ accessToken, refreshToken });
      return;
    }

    writeStoredSession(null);
    api.dispatch(baseApi.util.resetApiState());
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware, listenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
