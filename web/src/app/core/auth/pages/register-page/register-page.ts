import { Component } from '@angular/core';

import { RegisterForm } from './components/register-form/register-form';
import { AuthSwitch } from '../../components/auth-switch/auth-switch';

@Component({
  selector: 'app-register-page',
  host: {
    class: 'flex flex-col gap-4 w-full xs:w-auto items-center',
  },
  templateUrl: './register-page.html',
  imports: [RegisterForm, AuthSwitch],
})
export class RegisterPage {}
