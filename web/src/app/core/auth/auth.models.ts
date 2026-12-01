import z from 'zod';

import { loginSchema, registerSchema } from './auth.schemas';

export type RegisterRequest = z.infer<typeof registerSchema>;

export type LoginRequest = z.infer<typeof loginSchema>;

export interface AuthResponse {
  user: User;
}

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}
