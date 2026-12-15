import z from 'zod';

import { passwordSchema } from '../../shared/schemas/password.schema';
import { emailSchema } from '../../shared/schemas/email.schema';

export const registerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, 'Name field is required!')
    .max(100, 'Name must not exceed 100 characters!'),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().min(1, 'Email field is required!'),
  password: z.string().min(1, 'Password field is required!'),
});

export const forgotPasswordSchema = z.strictObject({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .strictObject({
    newPassword: passwordSchema,
    repeatNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.repeatNewPassword, {
    message: "Passwords don't match!",
    path: ['repeatNewPassword'],
  });
