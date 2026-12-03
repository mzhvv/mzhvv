import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { RequireAuth } from '@app/guards/require-auth';
import { RequireGuest } from '@app/guards/require-guest';
import { HomePage, LoginPage, UsersPage } from '@app/lazy-pages';
import Main from '@pages/main';
import { LazyPage } from '@shared/ui/lazy-page';

const routes = [
  {
    path: '/login',
    element: (
      <RequireGuest>
        <LazyPage>
          <LoginPage />
        </LazyPage>
      </RequireGuest>
    ),
  },
  {
    element: (
      <RequireAuth>
        <Main.Layout />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: (
          <LazyPage>
            <HomePage />
          </LazyPage>
        ),
      },
      {
        path: 'users',
        element: (
          <LazyPage>
            <UsersPage />
          </LazyPage>
        ),
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
] satisfies RouteObject[];

export const router = createBrowserRouter(routes);
