import z from 'zod';

export const envSchema = z.object({
  DATABASE_URL: z.url(),
  ACCESS_JWT_SECRET: z.string().min(32),
  REFRESH_JWT_SECRET: z.string().min(32),
  CORS_ORIGIN: z.url(),
  NODE_ENV: z.enum(['development', 'production']).default('development'),
  EMAIL_FROM: z.string().min(1),
  WEB_URL: z.url(),
  PORT: z.preprocess(
    (val) => (val === '' ? undefined : val),
    z.coerce.number().default(3000),
  ),
});

export type Env = z.infer<typeof envSchema>;
