import z from 'zod';

import { forgotPasswordSchema, loginSchema, registerSchema } from './auth.schemas';

export type RegisterRequest = z.infer<typeof registerSchema>;

export type LoginRequest = z.infer<typeof loginSchema>;

export type ForgotPasswordRequest = z.infer<typeof forgotPasswordSchema>;

export interface UserResponse {
  user: User;
}

export interface MessageResponse {
  message: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}
