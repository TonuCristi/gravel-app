import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormField, FormRoot, validateStandardSchema } from '@angular/forms/signals';

import { TextInput } from '../../../../../../shared/components/text-input/text-input';
import { PasswordInput } from '../../../../../../shared/components/password-input/password-input';
import { Button } from '../../../../../../shared/components/button/button';
import { AuthStore } from '../../../../auth-store';
import { registerSchema } from '../../../../auth.schemas';
import { Message } from '../../../../../../shared/components/message/message';

@Component({
  selector: 'app-register-form',
  templateUrl: './register-form.html',
  imports: [FormField, TextInput, PasswordInput, Button, FormRoot, Message],
})
export class RegisterForm implements OnInit {
  public readonly authStore = inject(AuthStore);

  private readonly registerModel = signal({
    name: '',
    email: '',
    password: '',
  });

  public readonly registerForm = form(
    this.registerModel,
    (schemaPath) => {
      validateStandardSchema(schemaPath, registerSchema);
    },
    {
      submission: {
        action: async () => {
          this.authStore.register(this.registerModel());
        },
      },
    },
  );

  ngOnInit(): void {
    this.authStore.clearError();
  }
}
