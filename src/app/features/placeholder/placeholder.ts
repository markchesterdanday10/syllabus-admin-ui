import { Component, input } from '@angular/core';

/** Stands in for a page that is not built yet. Delete it once no route uses it. */
@Component({
  selector: 'app-placeholder',
  styles: `
    h1 {
      margin: 0 0 var(--app-space-sm);
      font: var(--mat-sys-headline-small);
    }

    p {
      margin: 0;
    }
  `,
  template: `
    <h1>{{ heading() }}</h1>
    <p>This page is not built yet.</p>
  `,
})
export class Placeholder {
  /** Set by the route's `data`. */
  readonly heading = input.required<string>();
}
