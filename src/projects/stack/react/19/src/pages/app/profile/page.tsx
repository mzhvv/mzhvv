import { ClockIcon, KeyRoundIcon, LogOutIcon, UserXIcon } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router';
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
import { useSignOut } from '@features/auth/logout/model/use-sign-out';
import { useGetUsersQuery } from '@features/users/api';
import { selectAccessToken, useCurrentUser } from '@entities/session';
import { UserAvatar } from '@entities/user';
import { formatDateTime, formatTime } from '@shared/lib/format';
import { decodeToken, getTokenExpiry } from '@shared/lib/jwt';
import { useAppSelector } from '@shared/lib/redux/hooks';

export default function ProfilePage() {
  const { userId } = useParams<{ userId?: string }>();
  const currentUser = useCurrentUser();
  const accessToken = useAppSelector(selectAccessToken);
  const { signOut, isPending } = useSignOut();

  const isOwnProfile = !userId || userId === currentUser?.id;
  const { data: users, isLoading } = useGetUsersQuery(undefined, {
    skip: isOwnProfile || !currentUser,
  });

  if (!currentUser) {
    return <Navigate to="/quick-login" replace />;
  }

  const user = isOwnProfile ? currentUser : users?.find((item) => item.id === userId);

  if (!isOwnProfile && isLoading) {
    return (
      <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Spinner data-icon="inline-start" />
        Загружаем профиль…
      </div>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserXIcon data-icon="inline-start" />
            Пользователь не найден
          </CardTitle>
          <CardDescription>Возможно, аккаунт был удалён или ID неверный.</CardDescription>
        </CardHeader>
        <CardFooter className="border-t pt-4">
          <Button asChild variant="outline">
            <Link to="/dashboard/users">К списку пользователей</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const displayName = user.displayName ?? user.username;
  const expiry = getTokenExpiry(accessToken);
  const sessionId = isOwnProfile ? decodeToken(accessToken)?.sid : undefined;
  const roleLabel = user.role === 'ADMIN' ? 'Администратор' : 'Пользователь';

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Badge variant="secondary" className="w-fit">
          Профиль
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {isOwnProfile ? `С возвращением, ${displayName}` : displayName}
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
              <UserAvatar user={user} className="size-12" />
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
              <Badge variant={isOwnProfile ? 'secondary' : 'outline'}>
                {isOwnProfile ? 'active' : 'private'}
              </Badge>
            </CardAction>
            <CardDescription>
              {isOwnProfile
                ? 'Stateless access + серверная сессия в PostgreSQL'
                : 'Данные сессии доступны только владельцу аккаунта'}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Access истекает</dt>
                <dd className="font-medium">{isOwnProfile && expiry ? formatTime(expiry) : '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Refresh</dt>
                <dd>{isOwnProfile ? '7 дней · ротация' : '—'}</dd>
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
              {isOwnProfile
                ? 'Logout и ротация refresh-токена отзывают сессию сразу: guard проверяет её в БД на каждом запросе.'
                : 'Сессия другого пользователя не раскрывается через UI.'}
            </p>
          </CardContent>

          {isOwnProfile ? (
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
          ) : null}
        </Card>
      </div>
    </div>
  );
}
