import z from 'zod';

import { passwordSchema } from '../../../common/schemas/password.schema.js';

export const resetPasswordSchema = z
  .strictObject({
    token: z.string('Token is required!').min(1, 'Token is required!'),
    newPassword: passwordSchema,
    repeatNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.repeatNewPassword, {
    message: 'Passwords do not match!',
    path: ['repeatNewPassword'],
  });

export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
