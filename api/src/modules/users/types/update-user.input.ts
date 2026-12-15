import { UserUpdateInput } from '../../../generated/prisma/models.js';

export type UpdateUserInput = Pick<
  UserUpdateInput,
  | 'email'
  | 'name'
  | 'refreshTokenHash'
  | 'resetPasswordTokenHash'
  | 'resetPasswordTokenExpiresAt'
>;
