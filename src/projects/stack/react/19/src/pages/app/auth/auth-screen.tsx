import { Link, useNavigate, useSearchParams } from 'react-router';
import { Button } from '@workspace/shadcn-ui-radix/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@workspace/shadcn-ui-radix/components/card';
import { Separator } from '@workspace/shadcn-ui-radix/components/separator';
import { LoginForm } from '@features/auth/quick-login/ui/login-form';
import { defaultDemoAccount, demoAccounts } from '@shared/lib/demo-accounts';
import { AuthShell } from '@widgets/auth-shell/ui/auth-shell';
import { ProfilePicker } from '@widgets/profile-picker/ui/profile-picker';

function findAccount(username: string) {
  return demoAccounts.find((account) => account.username === username) ?? defaultDemoAccount;
}

/**
 * Cards + form together. Clicking a card updates the URL to
 * /auth/login?profile=<user> and prefills login/password via LoginForm remount.
 */
export function AuthScreen() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requested = searchParams.get('profile');
  const account = findAccount(requested ?? defaultDemoAccount.username);

  return (
    <AuthShell>
      <div className="flex flex-col gap-1 lg:hidden">
        <h1 className="text-2xl font-semibold tracking-tight">Вход в Auth Demo</h1>
        <p className="text-sm text-muted-foreground">
          Выберите профиль — логин и пароль подставятся автоматически.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle role="heading" aria-level={2}>
            Выберите профиль
          </CardTitle>
          <CardDescription>
            Нажмите на карточку аккаунта — логин и пароль подставятся в форму.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <ProfilePicker
            value={account.username}
            onChange={(username) => {
              navigate(`/auth/login?profile=${encodeURIComponent(username)}`, {
                replace: true,
              });
            }}
          />
          <Separator />
          <LoginForm key={account.username} account={account} />
        </CardContent>

        <CardFooter className="flex items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
          <span>{demoAccounts.length} профиля · JWT-сессия</span>
          <Button asChild variant="ghost" size="sm">
            <Link to="/home">На главную</Link>
          </Button>
        </CardFooter>
      </Card>
    </AuthShell>
  );
}
