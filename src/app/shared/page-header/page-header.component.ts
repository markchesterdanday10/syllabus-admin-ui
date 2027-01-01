import { Component, input } from '@angular/core';

/** The page's only h1. Projected content, such as buttons, goes beside it. */
@Component({
  host: { class: 'mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2' },
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
})
export class PageHeaderComponent {
  readonly heading = input.required<string>();
}
