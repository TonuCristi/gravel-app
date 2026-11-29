import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  host: {
    class: 'flex min-h-dvh flex-col items-center justify-center',
  },
  templateUrl: './auth-layout.html',
  imports: [RouterOutlet],
})
export class AuthLayout {}
