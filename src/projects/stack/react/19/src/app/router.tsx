import { createBrowserRouter, Navigate, Outlet, type RouteObject } from 'react-router';
import UsersPage from '@pages/dashboard/users/page';
import HomePage from '@pages/home/page';
import MainLayout from '@pages/layout';
import ProfilePage from '@pages/profile/page';
import { AuthLayout, LoginPage, QuickLoginPage, SignupPage } from '@/pages/auth';
import { NotFound } from '@/pages/system';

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
  element: <Outlet />,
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
