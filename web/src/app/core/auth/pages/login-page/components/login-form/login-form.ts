import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormRoot, FormField, validateStandardSchema } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';

import { AuthStore } from '../../../../auth-store';
import { TextInput } from '../../../../../../shared/components/text-input/text-input';
import { PasswordInput } from '../../../../../../shared/components/password-input/password-input';
import { LoginRequest } from '../../../../auth.models';
import { Button } from '../../../../../../shared/components/button/button';
import { loginSchema } from '../../../../auth.schemas';
import { Message } from '../../../../../../shared/components/message/message';

@Component({
  imports: [FormRoot, TextInput, FormField, PasswordInput, Button, RouterLink, Message],
  selector: 'app-login-form',
  templateUrl: './login-form.html',
})
export class LoginForm implements OnInit {
  public readonly authStore = inject(AuthStore);

  private readonly loginModel = signal({
    email: '',
    password: '',
  });

  public readonly loginForm = form(
    this.loginModel,
    (schemPath) => {
      validateStandardSchema(schemPath, loginSchema);
    },
    {
      submission: {
        action: async () => {
          this.authStore.login(this.loginModel());
        },
      },
    },
  );

  ngOnInit(): void {
    this.authStore.clearError();
  }

  public getError(fieldName: keyof LoginRequest) {
    const field = this.loginForm[fieldName]();

    return (field.dirty() || field.touched()) && field.invalid() ? field.errors()[0].message : null;
  }
}
