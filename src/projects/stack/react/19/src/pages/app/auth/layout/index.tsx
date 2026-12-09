import { NavLink, Outlet } from 'react-router';
import { cn } from '@workspace/shadcn-ui-radix/lib/utils';
import { AuthShell } from './ui/auth-shell';

const AUTH_NAV = [
  { to: 'quick-login', label: 'Quick login' },
  { to: 'login', label: 'Login' },
  { to: 'signup', label: 'Sign up' },
];

export default function AuthLayout() {
  return (
    <AuthShell>
      <div className="flex flex-col gap-6">
        <nav
          aria-label="Auth pages"
          className="grid grid-cols-3 gap-1 rounded-xl border bg-muted/30 p-1"
        >
          {AUTH_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-2 py-2 text-center text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Outlet />
      </div>
    </AuthShell>
  );
}
