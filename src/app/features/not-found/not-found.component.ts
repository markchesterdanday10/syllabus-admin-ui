import { Component, RESPONSE_INIT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';

@Component({
  imports: [HlmButton, RouterLink],
  selector: 'app-not-found',
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {
  constructor() {
    // Only there while the server renders the page, which would otherwise answer 200.
    const response = inject(RESPONSE_INIT);
    if (response) {
      response.status = 404;
    }
  }
}
