import { Component, computed, input } from '@angular/core';

type Variant = 'error' | 'success';

@Component({
  selector: 'app-message',
  template: `<p [class]="styles()"><ng-content /></p>`,
})
export class Message {
  public readonly variant = input<Variant>('success');

  public readonly styles = computed(
    () => `text-xs font-semibold ${this.variant() === 'error' ? 'text-red-500' : 'text-green-600'}`,
  );
}
