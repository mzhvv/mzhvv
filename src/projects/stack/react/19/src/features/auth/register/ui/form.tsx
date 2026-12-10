import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlertIcon, EyeIcon, EyeOffIcon, UserPlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, AlertDescription, AlertTitle } from '@workspace/shadcn-ui-radix/components/alert';
import { Button } from '@workspace/shadcn-ui-radix/components/button';
import {
  Field,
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
import { getApiErrorMessage } from '@shared/api/errors';
import { registerFormSchema, type RegisterFormValues } from '../model/schema';
import { useRegister } from '../model/use-register';

export function RegisterForm() {
  const { submit, isLoading } = useRegister();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { username: '', email: '', password: '' },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);

    try {
      await submit(values);
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    }
  };

  const pending = isLoading || isSubmitting;

  return (
    <form
      noValidate
      aria-label="Регистрация"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <FieldGroup>
        <Field data-invalid={Boolean(errors.username)}>
          <FieldLabel htmlFor="signup-username">Логин</FieldLabel>
          <Input
            id="signup-username"
            autoComplete="username"
            placeholder="new-user"
            aria-invalid={Boolean(errors.username)}
            {...register('username')}
          />
          <FieldError errors={[errors.username]} />
        </Field>

        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="signup-email">Email</FieldLabel>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          <FieldError errors={[errors.email]} />
        </Field>

        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="signup-password">Пароль</FieldLabel>
          <InputGroup>
            <InputGroupInput
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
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
        </Field>
      </FieldGroup>

      {serverError ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>Не удалось зарегистрироваться</AlertTitle>
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <Spinner data-icon="inline-start" /> : <UserPlusIcon data-icon="inline-start" />}
        {pending ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
      </Button>
    </form>
  );
}
