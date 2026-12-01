import z from 'zod';

export const loginSchema = z.strictObject({
  email: z.string().toLowerCase().min(1, 'Email field is required!'),
  password: z.string().min(1, 'Password field is required!'),
});

export const registerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, 'Name field is required!')
    .max(100, 'Name must not exceed 100 characters!'),
  email: z.email({ error: 'Invalid email!' }).trim().toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters!')
    .max(72, 'Password must not exceed 72 characters!'),
});
