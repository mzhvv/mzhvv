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
import type { DemoAccount } from '@entities/user';
import { getApiErrorMessage } from '@shared/api/errors';
import { env } from '@shared/config/env';
import { useAppDispatch } from '@shared/lib/redux/hooks';
import { quickLoginSchema, type LoginFormValues } from '../model/schema';

interface QuickLoginFormProps {
  account: DemoAccount;
  redirectTo?: string;
  onSuccess?: () => void;
}

export function QuickLoginForm({
  account,
  redirectTo = '/dashboard',
  onSuccess,
}: QuickLoginFormProps) {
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
    resolver: zodResolver(quickLoginSchema),
    defaultValues: {
      login: account.username,
      password: env.demoMode ? account.password : '',
    },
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
      aria-label="Вход по выбранному профилю"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <FieldGroup>
        <Field data-invalid={Boolean(errors.login)}>
          <FieldLabel htmlFor="login">Логин</FieldLabel>
          <Input
            id="login"
            readOnly
            autoComplete="username"
            aria-invalid={Boolean(errors.login)}
            {...register('login')}
          />
          <FieldDescription>Профиль выбирается карточкой выше.</FieldDescription>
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
          <FieldDescription>
            {env.demoMode ? (
              <>
                Демо-режим: пароль подставлен автоматически (
                <span className="font-mono text-foreground">{account.password}</span>).
              </>
            ) : (
              'Введите пароль выбранного аккаунта.'
            )}
          </FieldDescription>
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
