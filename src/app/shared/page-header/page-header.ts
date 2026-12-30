import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft } from '@ng-icons/lucide';

/** The page's only h1. Projected content, such as buttons, goes beside it. */
@Component({
  host: { class: 'mb-6 block' },
  imports: [NgIcon, RouterLink],
  providers: [provideIcons({ lucideArrowLeft })],
  selector: 'app-page-header',
  template: `
    @if (backLink(); as link) {
      <a
        class="mb-2 inline-flex min-h-6 items-center gap-1 rounded-sm text-sm text-primary underline-offset-4 hover:underline"
        [routerLink]="link"
      >
        <ng-icon name="lucideArrowLeft" />
        {{ backLabel() ?? 'Back' }}
      </a>
    }
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h1 class="min-w-0 text-2xl font-semibold tracking-tight wrap-anywhere">{{ heading() }}</h1>
      <div class="flex flex-wrap items-center gap-2 empty:hidden"><ng-content /></div>
    </div>
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
  /** Router path of the page above this one. */
  readonly backLink = input<string>();
  /** Names that page, for example "Subjects". */
  readonly backLabel = input<string>();
}
