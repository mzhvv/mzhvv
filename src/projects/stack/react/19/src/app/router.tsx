import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { RequireAuth } from '@app/guards/require-auth';
import { RequireGuest } from '@app/guards/require-guest';
import { AuthLoginPage, AuthPage, DashboardPage, UsersPage } from '@app/lazy-pages';
import Home from '@pages/home';
import Main from '@pages/main';
import { LazyPage } from '@shared/ui/lazy-page';

const routes = [
  {
    element: <Main.Layout />,
    children: [
      {
        path: '/',
        element: <Home.Page />,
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
        children: [
          {
            path: 'login',
            element: (
              <RequireGuest>
                <LazyPage>
                  <AuthLoginPage />
                </LazyPage>
              </RequireGuest>
            ),
          },
        ],
      },
      {
        path: 'login',
        element: (
          <RequireGuest>
            <LazyPage>
              <AuthLoginPage />
            </LazyPage>
          </RequireGuest>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <LazyPage>
            <DashboardPage />
          </LazyPage>
        ),
        children: [
          {
            path: 'users',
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
    ],
  },
] satisfies RouteObject[];

export const router = createBrowserRouter(routes);
