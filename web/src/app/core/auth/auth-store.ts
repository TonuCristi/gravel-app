import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';

import { exhaustMap, pipe, tap } from 'rxjs';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';

import { LoginRequest, RegisterRequest, User } from './auth.models';
import { AuthApi } from './auth-api';
import { getErrorMessage } from '../../shared/utils/get-error-message';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isLoading: true,
  isSubmitting: false,
  error: null,
};

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ user }) => ({
    isAuthenticated: computed(() => !!user()),
  })),
  withMethods((store, authApi = inject(AuthApi), router = inject(Router)) => ({
    register: rxMethod<RegisterRequest>(
      pipe(
        tap(() => patchState(store, { error: null, isSubmitting: true })),
        exhaustMap((payload) => {
          return authApi.register(payload).pipe(
            tapResponse({
              next: (res) => {
                patchState(store, { user: res.user, isSubmitting: false });
                router.navigate(['/']);
              },
              error: (error) => {
                patchState(store, { error: getErrorMessage(error), isSubmitting: false });
              },
            }),
          );
        }),
      ),
    ),
    login: rxMethod<LoginRequest>(
      pipe(
        tap(() => patchState(store, { error: null, isSubmitting: true })),
        exhaustMap((payload) => {
          return authApi.login(payload).pipe(
            tapResponse({
              next: (res) => {
                patchState(store, { user: res.user, isSubmitting: false });
                router.navigate(['/']);
              },
              error: (error) => {
                patchState(store, { error: getErrorMessage(error), isSubmitting: false });
              },
            }),
          );
        }),
      ),
    ),
    me: rxMethod<void>(
      pipe(
        exhaustMap(() => {
          return authApi.me().pipe(
            tapResponse({
              next: (res) => {
                patchState(store, { user: res.user, isLoading: false });
              },
              error: () => {
                patchState(store, { isLoading: false });
              },
            }),
          );
        }),
      ),
    ),
    logout: rxMethod<void>(
      pipe(
        tap(() => {
          patchState(store, { isSubmitting: true });
        }),
        exhaustMap(() => {
          return authApi.logout().pipe(
            tapResponse({
              next: () => {
                patchState(store, { user: null, isSubmitting: false });
                router.navigate(['/login']);
              },
              error: () => {
                patchState(store, { user: null, isSubmitting: false });
                router.navigate(['/login']);
              },
            }),
          );
        }),
      ),
    ),
    clearError() {
      patchState(store, { error: null });
    },
    clearSession() {
      if (store.isAuthenticated()) {
        router.navigate(['/login']);
      }
      patchState(store, { user: null });
    },
  })),
);
