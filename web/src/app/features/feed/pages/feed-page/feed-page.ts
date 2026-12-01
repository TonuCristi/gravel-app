import { Component, inject } from '@angular/core';

import { AuthStore } from '../../../../core/auth/auth-store';
import { Button } from '../../../../shared/components/button/button';

@Component({
  selector: 'app-feed-page',
  templateUrl: './feed-page.html',
  imports: [Button],
})
export class FeedPage {
  public readonly authStore = inject(AuthStore);

  public logout() {
    this.authStore.logout();
  }
}
