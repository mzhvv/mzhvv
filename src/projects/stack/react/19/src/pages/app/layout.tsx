import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import {
  ChevronsUpDownIcon,
  HomeIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  ShieldCheckIcon,
  UsersIcon,
} from 'lucide-react';

import { useAppSelector } from '@app/hooks';
import { useSignOut } from '@features/auth-logout/model/use-sign-out';
import { selectCurrentUser, selectIsAdmin } from '@entities/session';
import { getInitials } from '@shared/lib/format';
import {
  Avatar,
  AvatarFallback,
} from '@workspace/shadcn-ui-radix/components/avatar';
import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@workspace/shadcn-ui-radix/components/dropdown-menu';
import { Separator } from '@workspace/shadcn-ui-radix/components/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@workspace/shadcn-ui-radix/components/sidebar';
import { TooltipProvider } from '@workspace/shadcn-ui-radix/components/tooltip';

export default function MainLayout() {
  const user = useAppSelector(selectCurrentUser);
  const isAdmin = useAppSelector(selectIsAdmin);
  const { signOut, isPending } = useSignOut();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const displayName = user.displayName ?? user.username;
  const title = location.pathname.startsWith('/dashboard/users')
    ? 'Пользователи'
    : 'Дашборд';

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild size="lg" tooltip="Auth Demo">
                  <Link to="/home">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground [&_svg]:size-4">
                      <ShieldCheckIcon />
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5 text-left">
                      <span className="truncate text-sm font-semibold">Auth Demo</span>
                      <span className="truncate text-xs text-muted-foreground">
                        React 19 · JWT
                      </span>
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Навигация</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname === '/dashboard'}
                      tooltip="Дашборд"
                    >
                      <NavLink to="/dashboard">
                        <LayoutDashboardIcon />
                        <span>Дашборд</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>

                  {isAdmin ? (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        asChild
                        isActive={location.pathname === '/dashboard/users'}
                        tooltip="Пользователи"
                      >
                        <NavLink to="/dashboard/users">
                          <UsersIcon />
                          <span>Пользователи</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ) : null}

                  <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Главная">
                      <NavLink to="/home">
                        <HomeIcon />
                        <span>Главная</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton size="lg" tooltip={displayName}>
                      <Avatar className="size-8">
                        <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
                      </Avatar>
                      <span className="flex min-w-0 flex-col gap-0.5 text-left">
                        <span className="truncate text-sm font-medium">{displayName}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          @{user.username}
                        </span>
                      </span>
                      <ChevronsUpDownIcon className="ml-auto" />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent side="right" align="end" className="w-64">
                    <DropdownMenuLabel className="flex flex-col gap-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{displayName}</span>
                        <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                          {user.role}
                        </Badge>
                      </span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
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
                      <DropdownMenuItem onSelect={() => navigate('/home')}>
                        <HomeIcon />
                        Главная
                      </DropdownMenuItem>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />

                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        variant="destructive"
                        disabled={isPending}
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
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>

          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4" />
            <h1 className="text-sm font-medium">{title}</h1>
          </header>
          <div className="flex-1 p-4 md:p-6">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
