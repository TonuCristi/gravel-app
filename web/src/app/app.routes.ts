import { Routes } from '@angular/router';

import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { MainLayout } from './layouts/main-layout/main-layout';
import { authGuard } from './core/auth/auth-guard';
import { guestGuard } from './core/auth/guest-guard';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/feed/pages/feed-page/feed-page').then((m) => m.FeedPage),
      },
    ],
    canActivate: [authGuard],
  },
  {
    path: '',
    component: AuthLayout,
    loadChildren: () => import('./core/auth/auth.routes').then((m) => m.authRoutes),
    canActivate: [guestGuard],
  },
];
