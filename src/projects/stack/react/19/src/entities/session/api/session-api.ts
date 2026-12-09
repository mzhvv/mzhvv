import type { User } from '@entities/user';
import { baseApi } from '@shared/api/base-api';
import type { AuthResponse, LoginPayload, RefreshPayload } from './types';

export const sessionApi = baseApi.injectEndpoints({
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

export const { useLoginMutation, useRefreshMutation, useLazyMeQuery, useLogoutMutation } =
  sessionApi;
