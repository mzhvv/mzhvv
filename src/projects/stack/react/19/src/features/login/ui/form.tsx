import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlertIcon, EyeIcon, EyeOffIcon, LogInIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { Alert, AlertDescription, AlertTitle } from '@workspace/shadcn-ui-radix/components/alert';
import { Button } from '@workspace/shadcn-ui-radix/components/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@workspace/shadcn-ui-radix/components/field';
import { Input } from '@workspace/shadcn-ui-radix/components/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@workspace/shadcn-ui-radix/components/input-group';
import { Spinner } from '@workspace/shadcn-ui-radix/components/spinner';
import { useLoginMutation } from '@features/auth/api';
import { credentialsReceived } from '@features/auth/model';
import { getApiErrorMessage } from '@shared/api/errors';
import { env } from '@shared/config/env';
import { useAppDispatch } from '@shared/lib/redux/hooks';
import { loginFormSchema, type LoginFormValues } from '../model/schema';

interface LoginFormProps {
  redirectTo?: string;
  onSuccess?: () => void;
}

export function LoginForm({ redirectTo = '/dashboard', onSuccess }: LoginFormProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { login: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);

    try {
      const result = await login(values).unwrap();
      dispatch(credentialsReceived(result));
      onSuccess?.();
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    }
  };

  const pending = isLoading || isSubmitting;

  return (
    <form
      noValidate
      aria-label="Вход"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <FieldGroup>
        <Field data-invalid={Boolean(errors.login)}>
          <FieldLabel htmlFor="login">Логин или email</FieldLabel>
          <Input
            id="login"
            autoComplete="username"
            placeholder="user1"
            aria-invalid={Boolean(errors.login)}
            {...register('login')}
          />
          <FieldError errors={[errors.login]} />
        </Field>

        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="password">Пароль</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="button"
                size="icon-xs"
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <FieldError errors={[errors.password]} />
          {env.demoMode ? (
            <FieldDescription>
              Демо: <span className="font-mono text-foreground">user1</span> /{' '}
              <span className="font-mono text-foreground">User1#2026</span>
            </FieldDescription>
          ) : null}
        </Field>
      </FieldGroup>

      {serverError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Не удалось войти</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <Spinner data-icon="inline-start" /> : <LogInIcon data-icon="inline-start" />}
        {pending ? 'Входим…' : 'Войти'}
      </Button>
    </form>
  );
}
