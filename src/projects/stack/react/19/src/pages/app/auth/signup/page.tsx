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
import { RegisterForm } from '@features/auth/register/ui/form';

export default function SignupPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>
          Регистрация
        </CardTitle>
        <CardDescription>Создайте аккаунт, указав логин, email и пароль.</CardDescription>
      </CardHeader>

      <CardContent>
        <RegisterForm />
      </CardContent>

      <CardFooter className="justify-center border-t pt-4 text-sm">
        <span className="text-muted-foreground">Уже есть аккаунт? </span>
        <Button asChild variant="link" className="h-auto px-1">
          <Link to="/login">Войти</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
