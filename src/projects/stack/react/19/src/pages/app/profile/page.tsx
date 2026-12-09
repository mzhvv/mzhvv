import { Navigate } from 'react-router';
import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/shadcn-ui-radix/components/card';
import { Separator } from '@workspace/shadcn-ui-radix/components/separator';
import { useCurrentUser } from '@entities/session';
import { UserAvatar } from '@entities/user';
import { formatDateTime } from '@shared/lib/format';

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate text-right font-medium">{value}</span>
    </div>
  );
}

export default function ProfilePage() {
  const user = useCurrentUser();

  if (!user) {
    return <Navigate to="/quick-login" replace />;
  }

  const displayName = user.displayName ?? user.username;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Badge variant="secondary" className="w-fit">
          Профиль
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{displayName}</h1>
        <p className="text-sm text-muted-foreground">@{user.username}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Аккаунт</CardTitle>
          <CardDescription>Данные текущего пользователя.</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <div className="flex items-center gap-4">
            <UserAvatar user={user} className="size-14" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-lg font-medium">{displayName}</span>
              <span className="truncate text-sm text-muted-foreground">{user.email}</span>
            </div>
            <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'} className="ml-auto">
              {user.role}
            </Badge>
          </div>

          <Separator />

          <div className="divide-y">
            <ProfileRow label="ID" value={user.id} />
            <ProfileRow label="Логин" value={user.username} />
            <ProfileRow label="Email" value={user.email} />
            <ProfileRow label="Статус" value={user.isActive ? 'Активен' : 'Отключён'} />
            <ProfileRow label="Последний вход" value={formatDateTime(user.lastLoginAt)} />
            <ProfileRow label="Создан" value={formatDateTime(user.createdAt)} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
