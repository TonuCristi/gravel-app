import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-button',
  template: `<button [type]="type()" [disabled]="disabled()" (click)="click()" [class]="styles()">
    <ng-content />
  </button>`,
})
export class Button {
  public readonly type = input<HTMLButtonElement['type']>('button');
  public readonly disabled = input<boolean>(false);
  public readonly fullWidth = input<boolean>(true);

  public readonly clicked = output();

  public readonly styles = computed(
    () =>
      `cursor-pointer rounded-lg border border-zinc-900 bg-zinc-900 p-2 font-semibold text-zinc-100 transition-colors hover:bg-zinc-800 disabled:bg-zinc-800 disabled:cursor-not-allowed whitespace-nowrap ${this.fullWidth() ? 'w-full' : 'w-min'}`,
  );

  public click() {
    this.clicked.emit();
  }
}
