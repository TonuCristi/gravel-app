export const ACCESS_TOKEN_COOKIE = 'access_token';
export const cookieOptions = {
  path: '/',
  httpOnly: true, // hides the cookie from the JavaScript, you can't access with JavaScript
  sameSite: 'lax',
  secure: true,
  maxAge: 60 * 60 * 24,
} as const;
