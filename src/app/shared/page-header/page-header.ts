import { Component, input } from '@angular/core';

/** The page's only h1. Projected content, such as buttons, goes beside it. */
@Component({
  host: { class: 'mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2' },
  selector: 'app-page-header',
  template: `
    <h1 class="min-w-0 text-2xl font-semibold tracking-tight wrap-anywhere">{{ heading() }}</h1>
    <div class="flex flex-wrap items-center gap-2 empty:hidden"><ng-content /></div>
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
}
