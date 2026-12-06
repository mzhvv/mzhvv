import {
  ArrowRightIcon,
  ClockIcon,
  KeyRoundIcon,
  LogOutIcon,
  ShieldCheckIcon,
  UsersIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { Alert, AlertDescription, AlertTitle } from '@workspace/shadcn-ui-radix/components/alert';
import { Avatar, AvatarFallback } from '@workspace/shadcn-ui-radix/components/avatar';
import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
import { Button } from '@workspace/shadcn-ui-radix/components/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@workspace/shadcn-ui-radix/components/card';
import { Separator } from '@workspace/shadcn-ui-radix/components/separator';
import { Spinner } from '@workspace/shadcn-ui-radix/components/spinner';
import { useAppSelector } from '@app/hooks';
import { selectAccessToken, selectCurrentUser, selectIsAdmin } from '@entities/auth/session';
import { useSignOut } from '@features/auth/logout/model/use-sign-out';
import { formatDateTime, formatTime, getInitials } from '@shared/lib/format';
import { decodeToken, getTokenExpiry } from '@shared/lib/jwt';

export default function DashboardPage() {
  const user = useAppSelector(selectCurrentUser);
  const accessToken = useAppSelector(selectAccessToken);
  const isAdmin = useAppSelector(selectIsAdmin);
  const { signOut, isPending } = useSignOut();

  if (!user) {
    return null;
  }

  const displayName = user.displayName ?? user.username;
  const expiry = getTokenExpiry(accessToken);
  const sessionId = decodeToken(accessToken)?.sid;
  const roleLabel = user.role === 'ADMIN' ? 'Администратор' : 'Пользователь';

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Badge variant="secondary" className="w-fit">
          Дашборд
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          С возвращением, {displayName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Профиль @{user.username} · {roleLabel}
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Профиль</CardTitle>
            <CardAction>
              <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>{user.role}</Badge>
            </CardAction>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{displayName}</span>
                <span className="truncate text-sm text-muted-foreground">@{user.username}</span>
              </div>
            </div>

            <Separator />

            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="truncate">{user.email}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Статус</dt>
                <dd>
                  <Badge variant={user.isActive ? 'secondary' : 'destructive'}>
                    {user.isActive ? 'active' : 'disabled'}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Создан</dt>
                <dd>{formatDateTime(user.createdAt)}</dd>
              </div>
            </dl>
          </CardContent>

          <CardFooter className="flex items-center gap-1.5 border-t pt-4 text-xs text-muted-foreground">
            <ClockIcon data-icon="inline-start" />
            Последний вход: {formatDateTime(user.lastLoginAt)}
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Сессия</CardTitle>
            <CardAction>
              <Badge variant="secondary">active</Badge>
            </CardAction>
            <CardDescription>Stateless access + серверная сессия в PostgreSQL</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Access истекает</dt>
                <dd className="font-medium">{expiry ? formatTime(expiry) : '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Refresh</dt>
                <dd>7 дней · ротация</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Session id</dt>
                <dd className="truncate font-mono text-xs">
                  {sessionId ? `${sessionId.slice(0, 8)}…` : '—'}
                </dd>
              </div>
            </dl>

            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <KeyRoundIcon data-icon="inline-start" className="mt-0.5" />
              Logout и ротация refresh-токена отзывают сессию сразу: guard проверяет её в БД на
              каждом запросе.
            </p>
          </CardContent>

          <CardFooter className="border-t pt-4">
            <Button
              variant="outline"
              className="w-full"
              disabled={isPending}
              onClick={() => {
                void signOut();
              }}
            >
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <LogOutIcon data-icon="inline-start" />
              )}
              Сменить профиль
            </Button>
          </CardFooter>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Что дальше</CardTitle>
          <CardDescription>Возможности зависят от роли из токена и БД.</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          {isAdmin ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
                  <UsersIcon />
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Список пользователей</span>
                  <span className="text-sm text-muted-foreground">
                    Доступен только роли ADMIN — проверьте таблицу и роли.
                  </span>
                </div>
              </div>
              <Button asChild variant="outline">
                <Link to="/dashboard/users">
                  Открыть
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              </Button>
            </div>
          ) : (
            <Alert>
              <ShieldCheckIcon />
              <AlertTitle>Роль USER</AlertTitle>
              <AlertDescription>
                Список пользователей недоступен. Войдите под профилем Admin, чтобы увидеть read-only
                таблицу.
              </AlertDescription>
            </Alert>
          )}

          <Separator />

          <div className="grid gap-3 text-sm sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <span className="font-medium">Access JWT</span>
              <span className="text-muted-foreground">15 минут, issuer/audience.</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-medium">Refresh JWT</span>
              <span className="text-muted-foreground">7 дней, одноразовая ротация.</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-medium">Session</span>
              <span className="text-muted-foreground">Хеш refresh-токена в auth.sessions.</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
