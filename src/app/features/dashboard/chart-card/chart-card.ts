import { Component, computed, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { Bar, BarChart } from '../bar-chart/bar-chart';

export interface ChartRow extends Bar {
  /** Narrows the list at `listPath` down to what was counted. */
  filter: Params;
}

/** Counts as bars, and as a table for everyone who cannot use the bars. */
@Component({
  imports: [BarChart, RouterLink],
  selector: 'app-chart-card',
  styles: `
    :host {
      display: block;
      min-width: 0;
      padding: var(--app-space-md);
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface);
    }

    h2 {
      margin: 0 0 var(--app-space-md);
      font: var(--mat-sys-title-medium);
    }

    p {
      margin: 0;
    }

    /* The table goes beside the bars where there is room for both. */
    .counts {
      display: flex;
      flex-wrap: wrap;
      align-items: start;
      gap: var(--app-space-sm) var(--app-space-lg);
    }

    app-bar-chart {
      flex: 2 1 320px;
    }

    table {
      flex: 1 1 240px;
      border-collapse: collapse;
    }

    th,
    td {
      padding: 6px 0;
      border-block-start: 1px solid var(--mat-sys-outline-variant);
      font: var(--mat-sys-body-medium);
      text-align: start;
      overflow-wrap: anywhere;
    }

    thead th {
      border: 0;
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-medium);
    }

    th:last-child,
    td {
      padding-inline-start: var(--app-space-md);
      font-variant-numeric: tabular-nums;
      text-align: end;
      white-space: nowrap;
    }

    a {
      border-radius: var(--mat-sys-corner-extra-small);
      color: var(--mat-sys-primary);

      &:focus-visible {
        outline: 2px solid var(--mat-sys-primary);
        outline-offset: 2px;
      }
    }
  `,
  template: `
    <h2>{{ heading() }}</h2>
    @if (rows().length) {
      <div class="counts">
        @if (hasCounts()) {
          <app-bar-chart [bars]="rows()" [measure]="measure()" />
        }
        <table [attr.aria-label]="heading()">
          <thead>
            <tr>
              <th scope="col">{{ category() }}</th>
              <th scope="col">{{ measure() }}</th>
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track $index) {
              <tr>
                <th scope="row">
                  @if (listPath(); as path) {
                    <a [routerLink]="path" [queryParams]="row.filter">{{ row.label }}</a>
                  } @else {
                    {{ row.label }}
                  }
                </th>
                <td>{{ row.count }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <p>Nothing to count yet.</p>
    }
  `,
})
export class ChartCard {
  readonly heading = input.required<string>();
  /** What the rows are, for example "Status". */
  readonly category = input.required<string>();
  /** What is counted, for example "Syllabi". */
  readonly measure = input.required<string>();
  readonly rows = input.required<readonly ChartRow[]>();
  /** The rows are not links without it. */
  readonly listPath = input<string>();

  protected readonly hasCounts = computed(() => this.rows().some(({ count }) => count > 0));
}
