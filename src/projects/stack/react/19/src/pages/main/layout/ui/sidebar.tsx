import {
  ChevronRightIcon,
  ChevronsUpDownIcon,
  LogInIcon,
  LogOutIcon,
  UserExclamationPointIcon,
  UserIcon,
  UserLockIcon,
} from 'lucide-react';
import * as React from 'react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@workspace/shadcn-ui-radix/components/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@workspace/shadcn-ui-radix/components/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from '@workspace/shadcn-ui-radix/components/sidebar';
import { AuthDialog } from '@widgets/auth-dialog';
import { useSignOut } from '@features/auth/logout/model/use-sign-out';
import { selectCurrentUser } from '@entities/session';
import { UserAvatar, type User } from '@entities/user';
import { useAppSelector } from '@shared/lib/redux/hooks';

const data = {
  navMain: [
    {
      title: 'Authentication',
      url: '/quick-login',
      icon: <UserExclamationPointIcon />,
      isActive: true,
      items: [
        { title: 'Quick Log-in', url: '/quick-login' },
        { title: 'Log-in', url: '/login' },
        { title: 'Sign-up', url: '/signup' },
      ],
    },
    // имеет доступ каждый но, что то менять может только админ!
    {
      title: 'Dashboard (user read-only)',
      url: '/dashboard',
      icon: <UserLockIcon />,
    },
    {
      title: 'Profile',
      url: '/profile',
      icon: <UserIcon />,
    },
  ],
};

type NavMainProps = {
  items: {
    title: string;
    url: string;
    icon?: React.ReactNode;
    isActive?: boolean;
    items?: {
      title: string;
      url: string;
    }[];
  }[];
};

export const DynamicNavMain = ({ items }: NavMainProps) => {
  return (
    <SidebarGroup className="gap-0 p-2">
      <Collapsible defaultOpen className="group/nav rounded-xl border bg-background">
        <SidebarGroupLabel asChild className="p-0">
          <CollapsibleTrigger className="flex w-full items-center justify-between rounded-t-xl bg-transparent p-2 text-left">
            <span>Dynamic navigation</span>

            <SidebarMenuAction
              asChild
              className="static flex size-6 items-center justify-center rounded-md [&>svg]:transition-transform group-data-[state=open]/nav:[&>svg]:rotate-90"
            >
              <span>
                <ChevronRightIcon className="size-4" />
              </span>
            </SidebarMenuAction>
          </CollapsibleTrigger>
        </SidebarGroupLabel>

        <CollapsibleContent>
          <SidebarMenu className="rounded-b-xl p-2 pt-0">
            {items.map((item) => (
              <Collapsible
                key={item.title}
                asChild
                defaultOpen={item.isActive}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <Link to={item.url}>
                      {item.icon}
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>

                  {item.items ? (
                    <CollapsibleTrigger asChild>
                      <SidebarMenuAction className="data-[state=open]:rotate-90">
                        <ChevronRightIcon />
                        <span className="sr-only">Toggle</span>
                      </SidebarMenuAction>
                    </CollapsibleTrigger>
                  ) : null}

                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items?.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton asChild>
                            <Link to={subItem.url}>
                              <span>{subItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ))}
          </SidebarMenu>
        </CollapsibleContent>
      </Collapsible>
    </SidebarGroup>
  );
};

export const NavMain = ({ items }: NavMainProps) => {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Mavigation</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <Collapsible
            key={item.title}
            asChild
            defaultOpen={item.isActive}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip={item.title}>
                <Link to={item.url}>
                  {item.icon}
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>

              {item.items ? (
                <CollapsibleTrigger asChild>
                  <SidebarMenuAction className="data-[state=open]:rotate-90">
                    <ChevronRightIcon />
                    <span className="sr-only">Toggle</span>
                  </SidebarMenuAction>
                </CollapsibleTrigger>
              ) : null}

              <CollapsibleContent>
                <SidebarMenuSub>
                  {item.items?.map((subItem) => (
                    <SidebarMenuSubItem key={subItem.title}>
                      <SidebarMenuSubButton asChild>
                        <Link to={subItem.url}>
                          <span>{subItem.title}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
};

interface NavUserProps {
  user: User;
  isPending: boolean;
  onSignOut: () => void;
}

export function NavUser({ user, isPending, onSignOut }: NavUserProps) {
  const { isMobile } = useSidebar();
  const displayName = user.displayName ?? user.username;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              tooltip={displayName}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <UserAvatar user={user} className="h-8 w-8 rounded-lg" />
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{displayName}</span>
                <span className="truncate text-xs text-muted-foreground">{user.email}</span>
              </div>
              <ChevronsUpDownIcon className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-60"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <UserAvatar user={user} className="h-8 w-8 rounded-lg" />
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{displayName}</span>
                  <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link to="/dashboard">Дашборд</Link>
              </DropdownMenuItem>
              {user.role === 'ADMIN' ? (
                <DropdownMenuItem asChild>
                  <Link to="/dashboard/users">Пользователи</Link>
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive" disabled={isPending} onSelect={onSignOut}>
                <LogOutIcon />
                Выйти
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function GuestUser({ onLogin }: { onLogin: () => void }) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" tooltip="Войти" onClick={onLogin}>
          <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-accent-foreground [&_svg]:size-4">
            <LogInIcon />
          </span>
          <span className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">Войти</span>
            <span className="truncate text-xs text-muted-foreground">Quick login или пароль</span>
          </span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function MainSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAppSelector(selectCurrentUser);
  const { signOut, isPending } = useSignOut();
  const location = useLocation();
  const [authOpen, setAuthOpen] = useState(false);

  const callbackUrl = `${location.pathname}${location.search}${location.hash}`;

  return (
    <>
      <Sidebar collapsible="icon" {...props}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Link to="/">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-xs font-medium text-sidebar-primary-foreground">
                    R19
                  </div>
                  <span className="font-medium">react-19</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <DynamicNavMain items={data.navMain} />
          <NavMain items={data.navMain} />
        </SidebarContent>
        <SidebarFooter>
          {user ? (
            <NavUser
              user={user}
              isPending={isPending}
              onSignOut={() => {
                void signOut();
              }}
            />
          ) : (
            <GuestUser onLogin={() => setAuthOpen(true)} />
          )}
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} callbackUrl={callbackUrl} />
    </>
  );
}
