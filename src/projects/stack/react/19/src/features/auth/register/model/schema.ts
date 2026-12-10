import { z } from 'zod';

export const registerFormSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Логин должен содержать не менее 3 символов')
    .max(32, 'Логин не может быть длиннее 32 символов')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Используйте латинские буквы, цифры и символы . _ -'),
  email: z
    .string()
    .trim()
    .email('Введите корректный email')
    .max(254, 'Email не может быть длиннее 254 символов'),
  password: z
    .string()
    .min(8, 'Пароль должен быть не короче 8 символов')
    .max(72, 'Пароль не может быть длиннее 72 символов'),
});

export type RegisterFormValues = z.infer<typeof registerFormSchema>;
