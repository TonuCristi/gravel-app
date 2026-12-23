import { Component, signal } from '@angular/core';

import { provideIcons, NgIcon } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';

import { TextInput } from '../text-input/text-input';

@Component({
  selector: 'app-password-input',
  providers: [provideIcons({ lucideEye, lucideEyeOff })],
  host: {
    class: 'flex flex-col gap-1',
  },
  template: `
    <label [for]="inputId()" class="text-xs font-semibold">{{ label() }}</label>
    <div class="flex items-center rounded-md border border-zinc-300">
      <input
        [id]="inputId()"
        [type]="isHidden() ? 'password' : 'text'"
        [placeholder]="placeholder()"
        [value]="value()"
        (input)="value.set($event.target.value)"
        (blur)="touch.emit()"
        class="w-full py-2 pl-2 outline-0"
      />
      <button
        type="button"
        (click)="togglePassword()"
        class="flex cursor-pointer items-center justify-center p-2"
      >
        @if (isHidden()) {
          <ng-icon name="lucideEye" />
        } @else {
          <ng-icon name="lucideEyeOff" />
        }
      </button>
    </div>
    @if (getError()) {
      <div class="text-xs font-semibold text-red-500">{{ getError() }}</div>
    }
  `,
  imports: [NgIcon],
})
export class PasswordInput extends TextInput {
  public readonly isHidden = signal<boolean>(true);

  public togglePassword() {
    this.isHidden.update((prev) => !prev);
  }
}
