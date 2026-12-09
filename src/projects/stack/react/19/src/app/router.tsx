import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import AuthLayout from '@pages/auth/layout';
import LoginPage from '@pages/auth/login/page';
import QuickLoginPage from '@pages/auth/quick-login/page';
import SignupPage from '@pages/auth/signup/page';
import DashboardPage from '@pages/dashboard/page';
import UsersPage from '@pages/dashboard/users/page';
import HomePage from '@pages/home/page';
import MainLayout from '@pages/layout';
import ProfilePage from '@pages/profile/page';

const routes = [
  {
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        element: <AuthLayout />,
        children: [
          { path: 'quick-login', element: <QuickLoginPage /> },
          { path: 'login', element: <LoginPage /> },
          { path: 'signup', element: <SignupPage /> },
        ],
      },
      // это пользовательский user (@features/users)
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      // dashboard — для всех авторизованных, read-only
      {
        path: 'dashboard',
        element: <DashboardPage />,
        children: [
          {
            path: 'users',
            element: <UsersPage />,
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
