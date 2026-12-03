import { Navigate, useSearchParams } from 'react-router';
import { AuthScreen } from './auth-screen';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const profile = searchParams.get('profile');

  // /auth?profile=user1 -> /auth/login?profile=user1
  if (profile) {
    return <Navigate to={`/auth/login?profile=${encodeURIComponent(profile)}`} replace />;
  }

  return <AuthScreen />;
}
