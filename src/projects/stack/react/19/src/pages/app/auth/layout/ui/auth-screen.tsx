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
import { QuickLoginForm } from '@features/auth/quick-login/ui/form';
import { ProfilePicker } from '@features/auth/quick-login/ui/profile-picker';
import { defaultDemoAccount, demoAccounts } from '@entities/user';

function findAccount(username: string) {
  return demoAccounts.find((account) => account.username === username) ?? defaultDemoAccount;
}

/**
 * Quick login: profile cards + form in one card. AuthLayout owns the page
 * shell, so this component only renders the card itself.
 */
export function AuthScreen() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requested = searchParams.get('profile');
  const account = findAccount(requested ?? defaultDemoAccount.username);

  return (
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
            navigate(`/quick-login?profile=${encodeURIComponent(username)}`, {
              replace: true,
            });
          }}
        />
        <Separator />
        <QuickLoginForm key={account.username} account={account} />
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
        <span>{demoAccounts.length} профиля · JWT-сессия</span>
        <Button asChild variant="ghost" size="sm">
          <Link to="/">На главную</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
