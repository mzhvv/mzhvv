import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { RequireAuth } from '@app/guards/require-auth';
import { RequireGuest } from '@app/guards/require-guest';
import { AuthLoginPage, AuthPage, DashboardPage, HomePage, UsersPage } from '@app/lazy-pages';
import MainLayout from '@pages/layout';
import Main from '@pages/main';
import { LazyPage } from '@shared/ui/lazy-page';

const routes = [
  {
    element: <MainLayout />,
    children: [
      {
        path: '/',
        element: <HomePage />,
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
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
] satisfies RouteObject[];

export const router = createBrowserRouter(routes);
