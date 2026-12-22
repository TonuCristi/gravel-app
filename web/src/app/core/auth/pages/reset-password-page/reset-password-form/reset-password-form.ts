import { Component, inject, input, model, signal } from '@angular/core';
import { form, validateStandardSchema, FormRoot, FormField } from '@angular/forms/signals';

import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { resetPasswordSchema } from '../../../auth.schemas';
import { ResetPasswordRequest } from '../../../auth.models';
import { Button } from '../../../../../shared/components/button/button';
import { Message } from '../../../../../shared/components/message/message';
import { AuthApi } from '../../../auth-api';
import { PasswordInput } from '../../../../../shared/components/password-input/password-input';

@Component({
  selector: 'app-reset-password-form',
  templateUrl: './reset-password-form.html',
  imports: [FormRoot, FormField, Button, Message, PasswordInput],
})
export class ResetPasswordForm {
  public readonly token = input.required<string>();

  private readonly authApi = inject(AuthApi);

  public readonly message = model<string | null>(null);
  public readonly error = signal<string | null>(null);

  private readonly resetPasswordModel = signal({
    newPassword: '',
    repeatNewPassword: '',
  });

  public readonly resetPasswordForm = form(
    this.resetPasswordModel,
    (schemaPath) => {
      validateStandardSchema(schemaPath, resetPasswordSchema);
    },
    {
      submission: {
        action: async () => {
          this.message.set(null);
          this.error.set(null);

          try {
            const res = await firstValueFrom(
              this.authApi.resetPassword({ token: this.token(), ...this.resetPasswordModel() }),
            );

            this.message.set(res.message);
          } catch (error) {
            if (error instanceof HttpErrorResponse) {
              return this.error.set(error.error.message ?? 'Something went wrong!');
            }

            this.error.set('Something went wrong!');
          }
        },
      },
    },
  );

  public getError(fieldName: keyof ResetPasswordRequest) {
    const field = this.resetPasswordForm[fieldName]();

    return (field.dirty() || field.touched()) && field.invalid() ? field.errors()[0].message : null;
  }
}
