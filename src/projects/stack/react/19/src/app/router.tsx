import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';

import { RequireAuth } from '@app/guards/require-auth';
import { RequireGuest } from '@app/guards/require-guest';
import {
  AuthLoginPage,
  AuthPage,
  DashboardPage,
  HomePage,
  UsersPage,
} from '@app/lazy-pages';
import Main from '@pages/main';
import { LazyPage } from '@shared/ui/lazy-page';

const routes = [
  {
    index: true,
    element: <Navigate to="/auth" replace />,
  },
  {
    path: 'home',
    element: (
      <LazyPage>
        <HomePage />
      </LazyPage>
    ),
  },
  {
    path: 'auth',
    element: (
      <RequireGuest>
        <LazyPage>
          <AuthPage />
        </LazyPage>
      </RequireGuest>
    ),
  },
  {
    path: 'auth/login',
    element: (
      <RequireGuest>
        <LazyPage>
          <AuthLoginPage />
        </LazyPage>
      </RequireGuest>
    ),
  },
  {
    path: 'login',
    element: <Navigate to="/auth/login" replace />,
  },
  {
    element: (
      <RequireAuth>
        <Main.Layout />
      </RequireAuth>
    ),
    children: [
      {
        path: 'dashboard',
        element: (
          <LazyPage>
            <DashboardPage />
          </LazyPage>
        ),
      },
      {
        path: 'dashboard/users',
        element: (
          <LazyPage>
            <UsersPage />
          </LazyPage>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/home" replace />,
  },
] satisfies RouteObject[];

export const router = createBrowserRouter(routes);
