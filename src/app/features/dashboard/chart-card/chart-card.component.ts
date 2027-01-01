import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { ChartRow } from '../../../shared/interface/chart.interface';
import { BarChartComponent } from '../bar-chart/bar-chart.component';

/** Counts as bars, and as a table for everyone who cannot use the bars. */
@Component({
  host: { class: 'block min-w-0' },
  imports: [BarChartComponent, HlmCardImports, HlmTableImports, RouterLink],
  selector: 'app-chart-card',
  templateUrl: './chart-card.component.html',
})
export class ChartCardComponent {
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
