import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

/** The page's only h1. Projected content, such as buttons, goes beside it. */
@Component({
  imports: [MatIconModule, RouterLink],
  selector: 'app-page-header',
  styles: `
    :host {
      display: block;
      margin-block-end: var(--app-space-lg);
    }

    .back {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-block-end: var(--app-space-sm);
      border-radius: var(--mat-sys-corner-extra-small);
      color: var(--mat-sys-primary);
      font: var(--mat-sys-label-large);

      &:focus-visible {
        outline: 2px solid var(--mat-sys-primary);
        outline-offset: 2px;
      }
    }

    .row,
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--app-space-sm);
    }

    .row {
      justify-content: space-between;
      gap: var(--app-space-sm) var(--app-space-md);
    }

    .actions:empty {
      display: none;
    }

    h1 {
      min-width: 0;
      margin: 0;
      font: var(--mat-sys-headline-small);
      overflow-wrap: anywhere;
    }
  `,
  template: `
    @if (backLink(); as link) {
      <a class="back" [routerLink]="link">
        <mat-icon>arrow_back</mat-icon>
        {{ backLabel() ?? 'Back' }}
      </a>
    }
    <div class="row">
      <h1>{{ heading() }}</h1>
      <div class="actions"><ng-content /></div>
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
