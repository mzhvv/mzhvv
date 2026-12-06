import {
  createApi,
  fetchBaseQuery,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import {
  credentialsReceived,
  sessionCleared,
  type AuthState,
} from '@entities/auth/session/model/auth-slice';
import type { AuthResponse } from '@shared/api/types';
import { env } from '@shared/config/env';

interface StateWithAuth {
  auth: AuthState;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.apiUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as StateWithAuth).auth.accessToken;

    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }

    return headers;
  },
});

/**
 * Single-flight refresh: if several requests hit 401 at once, only one
 * /auth/refresh call is made and the rest wait for its result.
 */
let refreshPromise: Promise<boolean> | null = null;

async function refreshTokens(
  api: BaseQueryApi,
  extraOptions: Parameters<typeof rawBaseQuery>[2],
): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = (api.getState() as StateWithAuth).auth.refreshToken;

      if (!refreshToken) {
        return false;
      }

      const result = await rawBaseQuery(
        {
          url: '/auth/refresh',
          method: 'POST',
          body: { refreshToken },
        },
        api,
        extraOptions,
      );

      if (result.error || !result.data) {
        return false;
      }

      api.dispatch(credentialsReceived(result.data as AuthResponse));

      return true;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const url = typeof args === 'string' ? args : args.url;
  const isAuthHandshake = url.includes('/auth/login') || url.includes('/auth/refresh');

  if (result.error?.status === 401 && !isAuthHandshake) {
    const refreshed = await refreshTokens(api, extraOptions);

    if (refreshed) {
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  if (result.error?.status === 401 && !isAuthHandshake) {
    api.dispatch(sessionCleared());
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Me', 'User'],
  endpoints: () => ({}),
});
