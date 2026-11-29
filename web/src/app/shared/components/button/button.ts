import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-button',
  template: `<button (click)="click($event)" [class]="styles()">
    <ng-content />
  </button>`,
})
export class Button {
  public readonly fullWidth = input<boolean>(true);

  public readonly clicked = output();

  public readonly styles = computed(
    () =>
      `w-full cursor-pointer rounded-lg border border-zinc-900 bg-zinc-900 p-2 font-semibold text-zinc-100 transition-colors hover:bg-zinc-800 whitespace-nowrap ${this.fullWidth() ? 'w-full' : 'w-min'}`,
  );

  public click(e: MouseEvent) {
    e.preventDefault();

    this.clicked.emit();
  }
}
