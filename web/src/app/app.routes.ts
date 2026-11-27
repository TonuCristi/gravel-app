import { Routes } from '@angular/router';

import { AuthLayout } from './layouts/auth-layout/auth-layout';

export const routes: Routes = [
  {
    path: '',
    component: AuthLayout,
    loadChildren: () => import('./core/auth/auth.routes').then((m) => m.authRoutes),
  },
];
