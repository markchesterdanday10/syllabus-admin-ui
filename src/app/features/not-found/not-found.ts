import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MatButtonModule, RouterLink],
  selector: 'app-not-found',
  styles: `
    main {
      padding: var(--app-space-lg);
    }

    h1 {
      margin: 0 0 var(--app-space-sm);
      font: var(--mat-sys-headline-small);
    }

    p {
      margin: 0 0 var(--app-space-lg);
    }
  `,
  template: `
    <main>
      <h1>Page not found</h1>
      <p>The address may be mistyped, or the page may have moved.</p>
      <a matButton="filled" routerLink="/">Go to home</a>
    </main>
  `,
})
export class NotFound {}
