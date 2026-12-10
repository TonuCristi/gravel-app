import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ResetPasswordForm } from './reset-password-form/reset-password-form';
import { AuthSwitch } from '../../components/auth-switch/auth-switch';
import { Message } from '../../../../shared/components/message/message';

@Component({
  selector: 'app-reset-password-page',
  host: {
    class: 'flex flex-col gap-4 w-full xs:w-auto items-center',
  },
  templateUrl: './reset-password-page.html',
  imports: [ResetPasswordForm, AuthSwitch, RouterLink, Message],
})
export class ResetPasswordPage {
  public readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token');

  public readonly message = signal<string | null>(null);

  public readonly isPasswordReset = computed(() => this.message() !== null);
}
