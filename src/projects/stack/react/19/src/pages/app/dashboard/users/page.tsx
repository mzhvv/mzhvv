import { CircleAlertIcon, RefreshCwIcon, UsersIcon } from 'lucide-react';
import { Navigate } from 'react-router';
import { Alert, AlertDescription, AlertTitle } from '@workspace/shadcn-ui-radix/components/alert';
import { Avatar, AvatarFallback } from '@workspace/shadcn-ui-radix/components/avatar';
import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
import { Button } from '@workspace/shadcn-ui-radix/components/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/shadcn-ui-radix/components/card';
import { Skeleton } from '@workspace/shadcn-ui-radix/components/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@workspace/shadcn-ui-radix/components/table';
import { useGetUsersQuery } from '@app/api';
import { useAppSelector } from '@app/hooks';
import { selectIsAdmin } from '@entities/auth/session';
import { getApiErrorMessage } from '@shared/api/errors';
import type { AuthUser } from '@shared/api/types';
import { formatDateTime, getInitials } from '@shared/lib/format';

export default function UsersPage() {
  const isAdmin = useAppSelector(selectIsAdmin);

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <UsersContent />;
}

function UsersContent() {
  const { data, isLoading, isError, error, isFetching, refetch } = useGetUsersQuery();

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Badge variant="secondary" className="w-fit">
          ADMIN
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Пользователи</h1>
        <p className="text-sm text-muted-foreground">
          Read-only список из <code className="font-mono text-xs">GET /api/v1/users</code>. Создание
          и удаление в API намеренно отсутствуют.
        </p>
      </header>

      {isLoading ? <UsersSkeleton /> : null}

      {isError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Не удалось загрузить пользователей</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>{getApiErrorMessage(error)}</span>
            <Button
              variant="outline"
              size="sm"
              disabled={isFetching}
              onClick={() => {
                void refetch();
              }}
            >
              <RefreshCwIcon data-icon="inline-start" />
              Повторить
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {data ? <UsersTable users={data} /> : null}
    </div>
  );
}

function UsersTable({ users }: { users: AuthUser[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UsersIcon data-icon="inline-start" />
          Все аккаунты
        </CardTitle>
        <CardAction>
          <Badge variant="secondary">{users.length}</Badge>
        </CardAction>
        <CardDescription>Данные из схемы auth.users, без passwordHash.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Пользователь</TableHead>
                <TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead>Роль</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead className="text-right">Последний вход</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {users.map((user) => {
                const displayName = user.displayName ?? user.username;

                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
                        </Avatar>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-medium">{displayName}</span>
                          <span className="truncate text-xs text-muted-foreground">
                            @{user.username}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden max-w-56 truncate md:table-cell">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isActive ? 'secondary' : 'destructive'}>
                        {user.isActive ? 'active' : 'disabled'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatDateTime(user.lastLoginAt)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function UsersSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}
