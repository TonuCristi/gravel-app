import z from 'zod';

import { passwordSchema } from '../../../common/schemas/password.schema.js';
import { emailSchema } from '../../../common/schemas/email.schema.js';

export const registerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, 'Name field is required!')
    .max(100, 'Name must not exceed 100 characters!'),
  email: emailSchema,
  password: passwordSchema,
});

export type RegisterDto = z.infer<typeof registerSchema>;
