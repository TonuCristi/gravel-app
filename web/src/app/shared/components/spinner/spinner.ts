import { Component, computed, input } from '@angular/core';

type Size = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-spinner',
  template: `<div [class]="styles()"></div>`,
})
export class Spinner {
  public readonly size = input<Size>('md');

  public styles = computed(() => {
    const sizes: Record<Size, string> = {
      sm: 'h-6 w-6 border-4',
      md: 'h-10 w-10 border-6',
      lg: 'h-14 w-14 border-8',
    };

    return `rounded-full border border-zinc-300 border-r-zinc-900 animate-spin ${sizes[this.size()]}`;
  });
}
