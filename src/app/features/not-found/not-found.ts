import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';

@Component({
  imports: [HlmButton, RouterLink],
  selector: 'app-not-found',
  template: `
    <main class="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <h1 class="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p class="mt-2 mb-6">The address may be mistyped, or the page may have moved.</p>
      <a hlmBtn routerLink="/">Go to home</a>
    </main>
  `,
})
export class NotFound {}
