import {
  ChevronDownIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  ShieldCheckIcon,
  UsersIcon,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router';
import { Avatar, AvatarFallback } from '@workspace/shadcn-ui-radix/components/avatar';
import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
import { Button, buttonVariants } from '@workspace/shadcn-ui-radix/components/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@workspace/shadcn-ui-radix/components/dropdown-menu';
import { cn } from '@workspace/shadcn-ui-radix/lib/utils';
import { useAppSelector } from '@app/hooks';
import { selectCurrentUser, selectIsAdmin } from '@entities/session';
import { useSignOut } from '@features/auth-logout/model/use-sign-out';
import { getInitials } from '@shared/lib/format';

export function AppHeader() {
  const user = useAppSelector(selectCurrentUser);
  const isAdmin = useAppSelector(selectIsAdmin);
  const navigate = useNavigate();
  const { signOut, isPending: isLoggingOut } = useSignOut();

  if (!user) {
    return null;
  }

  const displayName = user.displayName ?? user.username;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <NavLink to="/home" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground [&_svg]:size-4">
              <ShieldCheckIcon />
            </span>
            <span className="text-sm font-semibold">Auth Demo</span>
          </NavLink>

          <nav className="hidden items-center gap-1 sm:flex" aria-label="Основная навигация">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                cn(buttonVariants({ variant: 'ghost', size: 'sm' }), isActive && 'bg-muted')
              }
            >
              <LayoutDashboardIcon data-icon="inline-start" />
              Дашборд
            </NavLink>

            {isAdmin ? (
              <NavLink
                to="/dashboard/users"
                className={({ isActive }) =>
                  cn(buttonVariants({ variant: 'ghost', size: 'sm' }), isActive && 'bg-muted')
                }
              >
                <UsersIcon data-icon="inline-start" />
                Пользователи
              </NavLink>
            ) : null}
          </nav>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-auto gap-2 px-2 py-1.5">
              <Avatar className="size-8">
                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <span className="hidden flex-col items-start text-left leading-tight sm:flex">
                <span className="text-sm font-medium">{displayName}</span>
                <span className="text-xs text-muted-foreground">@{user.username}</span>
              </span>
              <ChevronDownIcon className="text-muted-foreground" data-icon="inline-end" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="flex flex-col gap-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{displayName}</span>
                <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>{user.role}</Badge>
              </span>
              <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => navigate('/dashboard')}>
                <LayoutDashboardIcon />
                Дашборд
              </DropdownMenuItem>

              {isAdmin ? (
                <DropdownMenuItem onSelect={() => navigate('/dashboard/users')}>
                  <UsersIcon />
                  Пользователи
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                variant="destructive"
                disabled={isLoggingOut}
                onSelect={() => {
                  void signOut();
                }}
              >
                <LogOutIcon />
                Сменить профиль
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
