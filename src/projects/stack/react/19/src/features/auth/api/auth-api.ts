import { baseApi } from '@app/api/base-api';
import type { AuthResponse, AuthUser, LoginPayload, RefreshPayload } from '@shared/api/types';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginPayload>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
    }),
    refresh: builder.mutation<AuthResponse, RefreshPayload>({
      query: (body) => ({
        url: '/auth/refresh',
        method: 'POST',
        body,
      }),
    }),
    me: builder.query<AuthUser, void>({
      query: () => '/auth/me',
      providesTags: ['Me'],
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['Me', 'User'],
    }),
  }),
});

export const { useLoginMutation, useRefreshMutation, useLazyMeQuery, useLogoutMutation } = authApi;
