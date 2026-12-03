import { lazy } from 'react';

export const HomePage = lazy(() => import('@pages/home/page'));
export const AuthPage = lazy(() => import('@pages/auth/page'));
export const AuthLoginPage = lazy(() => import('@pages/auth/login/page'));
export const DashboardPage = lazy(() => import('@pages/dashboard/page'));
export const UsersPage = lazy(() => import('@pages/dashboard/users/page'));
