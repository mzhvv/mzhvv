import { createBrowserRouter, Navigate, Outlet, type RouteObject } from 'react-router';
import AuthLayout from '@pages/auth/layout';
import LoginPage from '@pages/auth/login/page';
import QuickLoginPage from '@pages/auth/quick-login/page';
import SignupPage from '@pages/auth/signup/page';
import DashboardLayout from '@pages/dashboard/layout';
import UsersPage from '@pages/dashboard/users/page';
import HomePage from '@pages/home/page';
import MainLayout from '@pages/layout';
import ProfilePage from '@pages/profile/page';

const auth = {
  element: <AuthLayout />,
  children: [
    { path: 'quick-login', element: <QuickLoginPage /> },
    { path: 'login', element: <LoginPage /> },
    { path: 'signup', element: <SignupPage /> },
  ],
} satisfies RouteObject;

const user = {
  path: 'profile',
  element: <Outlet />,
  children: [
    { index: true, element: <ProfilePage /> },
    { path: ':userId', element: <ProfilePage /> },
  ],
} satisfies RouteObject;

const admin = {
  path: 'dashboard',
  element: <DashboardLayout />,
  children: [
    { index: true, element: <Navigate to="users" replace /> },
    { path: 'users', element: <UsersPage /> },
  ],
} satisfies RouteObject;

const routes = [
  {
    element: <MainLayout />,
    children: [{ index: true, element: <HomePage /> }, auth, user, admin],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
] satisfies RouteObject[];

export const router = createBrowserRouter(routes);
