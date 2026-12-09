import { useState } from 'react';
import { Link } from 'react-router';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/shadcn-ui-radix/components/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@workspace/shadcn-ui-radix/components/tabs';
import { LoginForm } from '@features/auth/login/ui/form';
import { QuickLoginForm } from '@features/auth/quick-login/ui/form';
import { ProfilePicker } from '@features/auth/quick-login/ui/profile-picker';
import { defaultDemoAccount, demoAccounts } from '@entities/user';

const AUTH_ROUTES = ['/quick-login', '/login', '/signup', '/auth'];

function resolveRedirect(callbackUrl?: string) {
  if (!callbackUrl || !callbackUrl.startsWith('/')) {
    return '/dashboard';
  }

  const isAuthRoute = AUTH_ROUTES.some(
    (route) =>
      callbackUrl === route ||
      callbackUrl.startsWith(`${route}/`) ||
      callbackUrl.startsWith(`${route}?`),
  );

  return isAuthRoute ? '/dashboard' : callbackUrl;
}

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  callbackUrl?: string;
}

export function AuthDialog({ open, onOpenChange, callbackUrl }: AuthDialogProps) {
  const [selectedUsername, setSelectedUsername] = useState(defaultDemoAccount.username);
  const account =
    demoAccounts.find((item) => item.username === selectedUsername) ?? defaultDemoAccount;
  const redirectTo = resolveRedirect(callbackUrl);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Вход в Auth Demo</DialogTitle>
          <DialogDescription>
            Выберите профиль для быстрого входа или введите логин и пароль.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="quick" className="gap-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="quick">Quick login</TabsTrigger>
            <TabsTrigger value="login">Login</TabsTrigger>
          </TabsList>

          <TabsContent value="quick" className="flex flex-col gap-4">
            <ProfilePicker value={account.username} onChange={setSelectedUsername} />
            <QuickLoginForm
              key={account.username}
              account={account}
              redirectTo={redirectTo}
              onSuccess={() => onOpenChange(false)}
            />
          </TabsContent>

          <TabsContent value="login">
            <LoginForm redirectTo={redirectTo} onSuccess={() => onOpenChange(false)} />
          </TabsContent>
        </Tabs>

        <DialogFooter className="text-center text-sm text-muted-foreground sm:text-left">
          <span>
            Нет аккаунта?{' '}
            <Link
              to="/signup"
              className="font-medium text-foreground underline underline-offset-4"
              onClick={() => onOpenChange(false)}
            >
              Регистрация
            </Link>
          </span>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
