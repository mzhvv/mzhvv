import { baseApi } from '@app/api/base-api';
import type { AuthUser } from '@shared/api/types';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<AuthUser[], void>({
      query: () => '/users',
      providesTags: ['User'],
    }),
  }),
});

export const { useGetUsersQuery } = usersApi;
