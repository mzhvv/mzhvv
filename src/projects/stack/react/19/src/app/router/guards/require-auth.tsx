import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAppSelector } from '@app/hooks';
import { selectAuthStatus } from '@entities/auth/session';
import { FullPageLoader } from '@shared/ui/full-page-loader';

export function RequireAuth({ children }: { children: ReactNode }) {
  const status = useAppSelector(selectAuthStatus);

  if (status === 'idle' || status === 'restoring') {
    return <FullPageLoader />;
  }

  if (status !== 'authenticated') {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}
