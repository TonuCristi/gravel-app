import { Component, inject, model, signal } from '@angular/core';
import { form, FormRoot, FormField, validateStandardSchema } from '@angular/forms/signals';
import { HttpErrorResponse } from '@angular/common/http';

import { firstValueFrom } from 'rxjs';

import { TextInput } from '../../../../../../shared/components/text-input/text-input';
import { Button } from '../../../../../../shared/components/button/button';
import { Message } from '../../../../../../shared/components/message/message';
import { ForgotPasswordRequest } from '../../../../auth.models';
import { forgotPasswordSchema } from '../../../../auth.schemas';
import { AuthApi } from '../../../../auth-api';

@Component({
  selector: 'app-forgot-password-form',
  templateUrl: './forgot-password-form.html',
  imports: [FormRoot, TextInput, FormField, Button, Message],
})
export class ForgotPasswordForm {
  private readonly authApi = inject(AuthApi);

  public readonly isEmailSent = model<boolean>(false);
  public readonly message = model<string | null>(null);
  public readonly error = signal<string | null>(null);

  private readonly forgotPasswordModel = signal({
    email: '',
  });

  public readonly forgotPasswordForm = form(
    this.forgotPasswordModel,
    (schemaPath) => {
      validateStandardSchema(schemaPath, forgotPasswordSchema);
    },
    {
      submission: {
        action: async () => {
          this.message.set(null);
          this.error.set(null);

          try {
            const res = await firstValueFrom(
              this.authApi.forgotPassword(this.forgotPasswordModel()),
            );

            this.message.set(res.message);
            this.isEmailSent.set(true);
          } catch (error) {
            if (error instanceof HttpErrorResponse) {
              this.error.set(error.error.message);
            }
          }
        },
      },
    },
  );

  public getError(fieldName: keyof ForgotPasswordRequest) {
    const field = this.forgotPasswordForm[fieldName]();

    return (field.dirty() || field.touched()) && field.invalid() ? field.errors()[0].message : null;
  }
}
