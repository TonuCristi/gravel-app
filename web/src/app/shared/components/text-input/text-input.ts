import { Component, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

@Component({
  selector: 'app-text-input',
  host: {
    class: 'flex flex-col gap-1',
  },
  template: `
    <label [for]="inputId()" class="text-xs font-semibold">{{ label() }}</label>
    <input
      [id]="inputId()"
      type="text"
      [placeholder]="placeholder()"
      [value]="value()"
      (input)="value.set($event.target.value)"
      class="rounded-md border border-zinc-300 p-2 outline-0"
    />
    @if (error()) {
      <div class="text-xs font-semibold text-red-500">{{ error() }}</div>
    }
  `,
})
export class TextInput implements FormValueControl<string> {
  public readonly label = input<string>('');
  public readonly inputId = input<string>('');
  public readonly placeholder = input<string>('');
  public readonly error = input<string | null | undefined>();

  public readonly value = model('');
}
