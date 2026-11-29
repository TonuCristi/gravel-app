import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-auth-switch',
  template: `<a [routerLink]="link()"
    ><p class="text-xs font-medium text-zinc-600">
      {{ message() }}
      <span class="font-semibold text-red-700">{{ linkMessage() }}</span>
    </p></a
  >`,
  imports: [RouterLink],
})
export class AuthSwitch {
  public readonly message = input.required<string>();
  public readonly link = input.required<string>();
  public readonly linkMessage = input.required<string>();
}
