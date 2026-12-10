import { Routes } from '@angular/router';

import { RegisterPage } from './pages/register-page/register-page';
import { LoginPage } from './pages/login-page/login-page';
import { ForgotPasswordPage } from './pages/forgot-password-page/forgot-password-page';
import { ResetPasswordPage } from './pages/reset-password-page/reset-password-page';

export const authRoutes: Routes = [
  {
    path: 'register',
    component: RegisterPage,
    title: 'Register',
  },
  {
    path: 'login',
    component: LoginPage,
    title: 'Login',
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordPage,
    title: 'Forgot your password?',
  },
  {
    path: 'reset-password',
    component: ResetPasswordPage,
    title: 'Reset your password',
  },
];
