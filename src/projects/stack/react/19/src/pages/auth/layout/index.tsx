import { KeyRoundIcon, RefreshCwIcon, ShieldCheckIcon, SparklesIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
import { cn } from '@workspace/shadcn-ui-radix/lib/utils';
import { Brand } from '@shared/ui/brand';

const FEATURES = [
  {
    icon: KeyRoundIcon,
    title: 'Access + refresh JWT',
    description: 'Короткий access-токен и ротация refresh-сессии.',
  },
  {
    icon: RefreshCwIcon,
    title: 'Автообновление',
    description: '401 прозрачно повторяется после refresh.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Мгновенный отзыв',
    description: 'Logout и ротация действуют сразу.',
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-primary/5 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-primary/5 blur-3xl"
      />

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <aside className="hidden flex-col gap-10 lg:flex">
          <Brand />

          <div className="flex flex-col gap-4">
            <Badge variant="secondary" className="w-fit gap-1.5">
              <SparklesIcon data-icon="inline-start" />
              demo auth
            </Badge>
            <h1 className="max-w-md text-4xl font-semibold tracking-tight text-balance">
              Вход в Auth Demo
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Три профиля для быстрого входа, отдельный вход администратора и регистрация. Redux
              Toolkit хранит сессию, RTK Query обновляет токены, react-hook-form и zod проверяют
              формы.
            </p>
          </div>

          <ul className="flex max-w-md flex-col gap-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <li key={feature.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
                    <Icon />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{feature.title}</span>
                    <span className="text-sm text-muted-foreground">{feature.description}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="flex flex-col gap-6">
          <div className="lg:hidden">
            <Brand />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

const AUTH_NAV = [
  { to: 'quick-login', label: 'Quick login' },
  { to: 'login', label: 'Login' },
  { to: 'signup', label: 'Sign up' },
];

export const AuthLayout = () => {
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
};
