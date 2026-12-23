import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { catchError, switchMap, throwError } from 'rxjs';

import { AuthStore } from './auth-store';
import { AuthApi } from './auth-api';
import { environment } from '../../../environments/environment';

const SKIP_REFRESH_URLS = [
  '/auth/login',
  '/auth/register',
  '/auth/logout',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/reset-password',
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);
  const authApi = inject(AuthApi);

  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const clonedReq = req.clone({
    credentials: 'include', // allows the browser to send cookies with a request and store cookies from the response
  });

  return next(clonedReq).pipe(
    catchError((error) => {
      const shouldRefresh =
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !SKIP_REFRESH_URLS.some((url) => req.url.endsWith(url));

      if (!shouldRefresh) {
        return throwError(() => error);
      }

      return authApi.refresh().pipe(
        catchError((refreshError) => {
          authStore.clearSession();

          return throwError(() => refreshError);
        }),
        switchMap(() => {
          return next(clonedReq);
        }),
      );
    }),
  );
};
