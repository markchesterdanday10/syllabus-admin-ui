import { Component, computed, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { Bar } from '../../../shared/interface/chart.interface';
import { BarChart } from '../bar-chart/bar-chart';

export interface ChartRow extends Bar {
  /** Narrows the list at `listPath` down to what was counted. */
  filter: Params;
}

/** Counts as bars, and as a table for everyone who cannot use the bars. */
@Component({
  host: { class: 'block min-w-0' },
  imports: [BarChart, HlmCardImports, HlmTableImports, RouterLink],
  selector: 'app-chart-card',
  template: `
    <section hlmCard class="h-full">
      <div hlmCardHeader>
        <h2 hlmCardTitle>{{ heading() }}</h2>
      </div>
      <div hlmCardContent>
        @if (rows().length) {
          <!-- The table goes beside the bars where there is room for both. -->
          <div class="flex flex-wrap items-start gap-x-6 gap-y-2">
            @if (hasCounts()) {
              <app-bar-chart class="flex-2 basis-80" [bars]="rows()" [measure]="measure()" />
            }
            <table hlmTable class="flex-1 basis-60" [attr.aria-label]="heading()">
              <thead hlmTHead>
                <tr hlmTr>
                  <th hlmTh scope="col">{{ category() }}</th>
                  <th hlmTh class="text-end" scope="col">{{ measure() }}</th>
                </tr>
              </thead>
              <tbody hlmTBody>
                @for (row of rows(); track $index) {
                  <tr hlmTr>
                    <!-- Looks like the other cells. Spartan's class is for the headers of columns. -->
                    <th class="p-2 text-start font-normal wrap-anywhere" scope="row">
                      @if (listPath(); as path) {
                        <a [routerLink]="path" [queryParams]="row.filter">{{ row.label }}</a>
                      } @else {
                        {{ row.label }}
                      }
                    </th>
                    <td hlmTd class="text-end tabular-nums">{{ row.count }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p>Nothing to count yet.</p>
        }
      </div>
    </section>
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
