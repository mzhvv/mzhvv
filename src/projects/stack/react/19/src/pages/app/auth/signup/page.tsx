import { UserPlusIcon } from 'lucide-react';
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

export default function SignupPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>
          Регистрация
        </CardTitle>
        <CardDescription>
          В этом демо аккаунты создаются сидом, а API создания пользователей отсутствует.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col items-start gap-3 text-sm text-muted-foreground">
        <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-5">
          <UserPlusIcon />
        </span>
        <p>
          Используйте готовые профили: <span className="font-mono text-foreground">user1</span>,{' '}
          <span className="font-mono text-foreground">user2</span>,{' '}
          <span className="font-mono text-foreground">user3</span> или{' '}
          <span className="font-mono text-foreground">admin</span>.
        </p>
      </CardContent>

      <CardFooter className="border-t pt-4">
        <Button asChild className="w-full">
          <Link to="/quick-login">Перейти к быстрому входу</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
