import { baseApi } from '@features/auth/api/base-api';
import type { User } from '@entities/user';
import type { AuthResponse, LoginPayload, RefreshPayload } from './types';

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
    me: builder.query<User, void>({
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
