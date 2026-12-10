import { z } from 'zod';

export const loginFormSchema = z.object({
  login: z.string().trim().min(1, 'Введите логин или email').max(254, 'Слишком длинный логин'),
  password: z
    .string()
    .min(8, 'Пароль должен быть не короче 8 символов')
    .max(72, 'Пароль не может быть длиннее 72 символов'),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
