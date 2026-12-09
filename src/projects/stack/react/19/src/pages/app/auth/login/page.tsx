import { Link } from 'react-router';
import { Button } from '@workspace/shadcn-ui-radix/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@workspace/shadcn-ui-radix/components/card';
import { LoginForm } from '@features/auth/login/ui/form';

export default function LoginPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>
          Вход
        </CardTitle>
        <CardDescription>Введите логин или email и пароль от аккаунта.</CardDescription>
      </CardHeader>

      <CardContent>
        <LoginForm />
      </CardContent>

      <CardFooter className="border-t pt-4 text-sm text-muted-foreground">
        <span>
          Нужен быстрый вход?{' '}
          <Button asChild variant="link" className="h-auto p-0">
            <Link to="/quick-login">Выбрать профиль</Link>
          </Button>
        </span>
      </CardFooter>
    </Card>
  );
}
