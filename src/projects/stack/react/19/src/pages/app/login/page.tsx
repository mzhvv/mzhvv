import {
  KeyRoundIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@workspace/shadcn-ui-radix/components/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@workspace/shadcn-ui-radix/components/card';
import { Separator } from '@workspace/shadcn-ui-radix/components/separator';
import { LoginForm } from '@features/auth-login/ui/login-form';
import { defaultDemoAccount, demoAccounts, type DemoAccount } from '@shared/lib/demo-accounts';
import { ProfilePicker } from '@widgets/profile-picker/ui/profile-picker';

const FEATURES = [
  {
    icon: KeyRoundIcon,
    title: 'Access + refresh JWT',
    description: 'Короткий access-токен и ротация refresh-сессии.',
  },
  {
    icon: RefreshCwIcon,
    title: 'Автообновление',
    description: '401 прозрачно повторяется после refresh.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Мгновенный отзыв',
    description: 'Logout и смена пароля действуют сразу.',
  },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground [&_svg]:size-5">
        <ShieldCheckIcon />
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-semibold">Auth Demo</span>
        <span className="text-xs text-muted-foreground">NestJS · Prisma · React 19</span>
      </span>
    </div>
  );
}

function findAccount(username: string): DemoAccount {
  return demoAccounts.find((account) => account.username === username) ?? defaultDemoAccount;
}

export default function LoginPage() {
  const [selectedUsername, setSelectedUsername] = useState(defaultDemoAccount.username);
  const account = findAccount(selectedUsername);

  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-primary/5 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-primary/5 blur-3xl"
      />

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <aside className="hidden flex-col gap-10 lg:flex">
          <Brand />

          <div className="flex flex-col gap-4">
            <Badge variant="secondary" className="w-fit gap-1.5">
              <SparklesIcon data-icon="inline-start" />
              demo profiles
            </Badge>
            <h1 className="max-w-md text-4xl font-semibold tracking-tight text-balance">
              Войдите под одним из профилей
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Четыре предсозданных аккаунта с разными ролями. Redux Toolkit хранит сессию, RTK Query
              обновляет токены, react-hook-form и zod проверяют форму.
            </p>
          </div>

          <ul className="flex max-w-md flex-col gap-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <li key={feature.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
                    <Icon />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{feature.title}</span>
                    <span className="text-sm text-muted-foreground">{feature.description}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="flex flex-col gap-6">
          <div className="lg:hidden">
            <Brand />
          </div>

          <div className="flex flex-col gap-1 lg:hidden">
            <h1 className="text-2xl font-semibold tracking-tight">Вход в Auth Demo</h1>
            <p className="text-sm text-muted-foreground">Выберите профиль и подтвердите пароль.</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle role="heading" aria-level={2}>
                Выберите профиль
              </CardTitle>
              <CardDescription>
                Нажмите на карточку аккаунта, затем подтвердите вход паролем.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              <ProfilePicker value={selectedUsername} onChange={setSelectedUsername} />
              <Separator />
              <LoginForm key={account.username} account={account} />
            </CardContent>

            <CardFooter className="flex items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <UsersIcon data-icon="inline-start" />
                {demoAccounts.length} профиля
              </span>
              <span>JWT · 15 мин</span>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
