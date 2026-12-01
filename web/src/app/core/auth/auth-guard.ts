import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { filter, map, take } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';

import { AuthStore } from './auth-store';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authStore = inject(AuthStore);

  return toObservable(authStore.isLoading).pipe(
    filter((value) => !value),
    take(1),
    map(() => {
      const isAuthenticated = authStore.isAuthenticated();

      return isAuthenticated ? isAuthenticated : router.createUrlTree(['/login']);
    }),
  );
};
