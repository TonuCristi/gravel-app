import { Component, computed, input, model, output } from '@angular/core';
import { FormValueControl, ValidationError, WithOptionalFieldTree } from '@angular/forms/signals';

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
      (blur)="touch.emit()"
      class="rounded-md border border-zinc-300 p-2 outline-0"
    />
    @if (getError()) {
      <div class="text-xs font-semibold text-red-500">{{ getError() }}</div>
    }
  `,
})
export class TextInput implements FormValueControl<string> {
  public readonly label = input<string>('');
  public readonly inputId = input<string>('');
  public readonly placeholder = input<string>('');

  public readonly dirty = input<boolean>(false);
  public readonly touched = input<boolean>(false);
  public readonly invalid = input<boolean>(false);
  public readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);

  public readonly touch = output();

  public readonly value = model('');

  protected readonly getError = computed(() => {
    return (this.dirty() || this.touched()) && this.invalid() ? this.errors()[0].message : null;
  });
}
