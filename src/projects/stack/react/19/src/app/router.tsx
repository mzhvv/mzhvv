import { createBrowserRouter, Navigate, Outlet, type RouteObject } from 'react-router';
import { DashboardLayout, UsersPage } from '@/pages/admin';
import { AuthLayout, LoginPage, QuickLoginPage, SignupPage } from '@/pages/auth';
import { HomePage, MainLayout } from '@/pages/main';
import { NotFound } from '@/pages/system';
import { ProfilePage } from '@/pages/user';

const auth = {
  element: <AuthLayout />,
  children: [
    { path: 'quick-login', element: <QuickLoginPage /> },
    { path: 'login', element: <LoginPage /> },
    { path: 'signup', element: <SignupPage /> },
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

const user = {
  path: 'profile',
  element: <Outlet />,
  children: [
    { index: true, element: <ProfilePage /> },
    { path: ':userId', element: <ProfilePage /> },
  ],
} satisfies RouteObject;

const systemRoutes = [
  {
    path: '*',
    element: <NotFound />,
  },
] satisfies RouteObject[];

const routes = [
  {
    element: <MainLayout />,
    children: [{ index: true, element: <HomePage /> }, auth, admin, user, ...systemRoutes],
  },
] satisfies RouteObject[];

export const router = createBrowserRouter(routes);
