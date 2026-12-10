import { Component, computed, signal } from '@angular/core';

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
  public readonly message = signal<string | null>(null);

  public readonly isEmailSent = computed(() => this.message() !== null);

  public showForm() {
    this.message.set(null);
  }
}
