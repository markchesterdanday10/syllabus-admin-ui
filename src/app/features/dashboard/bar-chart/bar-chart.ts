import { BreakpointObserver } from '@angular/cdk/layout';
import {
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  ChartConfiguration,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { map } from 'rxjs';
import { ThemeService } from '../../../core/theme/theme.service';
import { wrapLabel } from './wrap-label';

// Only what the chart uses, which keeps the rest of Chart.js out of the download.
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

const LINE_HEIGHT = 14;
const ROW_GAP = 18;
const AXIS_HEIGHT = 32;

export interface Bar {
  label: string;
  count: number;
}

/**
 * Horizontal bars, one for each count. Hidden from screen readers and in forced colors, which a
 * canvas cannot follow, so show the same numbers as text next to it.
 */
@Component({
  host: { 'aria-hidden': 'true', '[style.height.px]': 'height()' },
  selector: 'app-bar-chart',
  styles: `
    :host {
      position: relative;
      display: block;
      min-width: 0;
    }

    @media (forced-colors: active) {
      :host {
        display: none;
      }
    }
  `,
  template: `<canvas #canvas></canvas>`,
})
export class BarChart {
  private readonly document = inject(DOCUMENT);
  private readonly theme = inject(ThemeService);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  readonly bars = input.required<readonly Bar[]>();
  /** What is counted, for example "Syllabi". */
  readonly measure = input.required<string>();

  private readonly systemIsDark = toSignal(
    inject(BreakpointObserver)
      .observe('(prefers-color-scheme: dark)')
      .pipe(map(({ matches }) => matches)),
  );
  private readonly labels = computed(() => this.bars().map(({ label }) => wrapLabel(label)));

  /** Every row gets the height of the longest label. */
  protected readonly height = computed(() => {
    const lines = Math.max(1, ...this.labels().map(({ length }) => length));
    return this.bars().length * (lines * LINE_HEIGHT + ROW_GAP) + AXIS_HEIGHT;
  });

  constructor() {
    afterRenderEffect((onCleanup) => {
      // A canvas keeps the colors it was drawn with, so draw again when the theme changes.
      this.theme.preference();
      this.systemIsDark();
      const chart = new Chart(this.canvas().nativeElement, this.config());
      onCleanup(() => chart.destroy());
    });
  }

  private config(): ChartConfiguration<'bar', number[], string[]> {
    const bars = this.bars();
    const text = this.color('--mat-sys-on-surface-variant');
    const line = this.color('--mat-sys-outline-variant');
    const font = { family: "'Open Sans', sans-serif", size: 12 };
    return {
      type: 'bar',
      data: {
        labels: this.labels(),
        datasets: [
          {
            label: this.measure(),
            data: bars.map(({ count }) => count),
            backgroundColor: this.color('--mat-sys-primary'),
            borderRadius: 4,
            maxBarThickness: 20,
          },
        ],
      },
      options: {
        animation: false,
        indexAxis: 'y',
        maintainAspectRatio: false,
        // The whole row reacts to the pointer, not only the bar.
        interaction: { axis: 'y', intersect: false, mode: 'nearest' },
        scales: {
          x: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: line },
            ticks: { color: text, font, maxTicksLimit: 6, precision: 0 },
          },
          y: {
            border: { color: line },
            grid: { display: false },
            ticks: { autoSkip: false, color: text, font },
          },
        },
        plugins: {
          tooltip: {
            backgroundColor: this.color('--mat-sys-inverse-surface'),
            bodyColor: this.color('--mat-sys-inverse-on-surface'),
            bodyFont: font,
            callbacks: { title: ([item]) => bars[item.dataIndex].label },
            displayColors: false,
            titleColor: this.color('--mat-sys-inverse-on-surface'),
            titleFont: { ...font, weight: 600 },
          },
        },
      },
    };
  }

  /** The canvas cannot read `var()` or `light-dark()`, so let the browser work out the color. */
  private color(token: string): string {
    const { nativeElement } = this.canvas();
    nativeElement.style.color = `var(${token})`;
    const color = this.document.defaultView?.getComputedStyle(nativeElement).color ?? '';
    nativeElement.style.color = '';
    return color;
  }
}
