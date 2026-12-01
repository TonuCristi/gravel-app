import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthStore } from './core/auth/auth-store';
import { Spinner } from './shared/components/spinner/spinner';

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  imports: [RouterOutlet, Spinner],
})
export class App implements OnInit {
  public readonly authStore = inject(AuthStore);

  ngOnInit(): void {
    this.authStore.me();
  }
}
