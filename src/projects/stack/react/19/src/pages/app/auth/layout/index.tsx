import { Outlet } from 'react-router';
import { AuthScreen } from './ui/auth-screen';

export default function AuhtLayout() {
  return (
    <div>
      <AuthScreen />
      <div>
        <div>nav</div>
        <Outlet />
      </div>
    </div>
  );
}
