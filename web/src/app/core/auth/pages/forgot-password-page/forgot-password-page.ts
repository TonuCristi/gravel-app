import { Component, signal } from '@angular/core';

import { AuthSwitch } from '../../components/auth-switch/auth-switch';
import { ForgotPasswordForm } from './components/forgot-password-form/forgot-password-form';
import { Button } from '../../../../shared/components/button/button';

@Component({
  selector: 'app-forgot-password-page',
  host: {
    class: 'flex flex-col gap-4 w-full xs:w-auto items-center',
  },
  templateUrl: './forgot-password-page.html',
  imports: [AuthSwitch, ForgotPasswordForm, Button],
})
export class ForgotPasswordPage {
  public readonly isEmailSent = signal<boolean>(false);
  public readonly message = signal<string | null>(null);

  public showForm() {
    this.isEmailSent.set(false);
  }
}
