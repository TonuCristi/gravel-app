import z from 'zod';

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters!')
  .max(72, 'Password must not exceed 72 characters!');
