import { Component } from '@angular/core';

import { LoginForm } from './components/login-form/login-form';
import { AuthSwitch } from '../../components/auth-switch/auth-switch';

@Component({
  selector: 'app-login-page',
  host: {
    class: 'flex flex-col gap-4 w-full xs:w-auto items-center',
  },
  templateUrl: './login-page.html',
  imports: [LoginForm, AuthSwitch],
})
export class LoginPage {}
