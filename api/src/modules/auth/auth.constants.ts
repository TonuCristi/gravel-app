import { API_PREFIX, API_VERSION } from '../../core/config/app.constants.js';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

export const ACCESS_TOKEN_EXPIRES_IN_MINUTES = 15;
export const REFRESH_TOKEN_EXPIRES_IN_DAYS = 7;

export const RESET_PASSWORD_TOKEN_EXPIRES_IN_MINUTES = 30;

export const accessTokenCookieOptions = {
  path: '/',
  httpOnly: true,
  sameSite: 'lax',
  secure: true,
  maxAge: 60 * ACCESS_TOKEN_EXPIRES_IN_MINUTES,
} as const;

export const refreshTokenCookieOptions = {
  path: `/${API_PREFIX}/v${API_VERSION}/auth`,
  httpOnly: true,
  sameSite: 'lax',
  secure: true,
  maxAge: 60 * 60 * 24 * REFRESH_TOKEN_EXPIRES_IN_DAYS,
} as const;
