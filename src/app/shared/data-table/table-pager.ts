import { Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronLeft,
  lucideChevronRight,
  lucideChevronsLeft,
  lucideChevronsRight,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmTooltip } from '@spartan-ng/helm/tooltip';

const PAGE_SIZES = [10, 25, 50];

/** The page size, the rows on screen and the buttons to other pages. */
@Component({
  host: {
    class: 'flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-xs/relaxed',
    role: 'group',
  },
  imports: [HlmButton, HlmLabel, HlmSelectImports, HlmTooltip, NgIcon],
  providers: [
    provideIcons({
      lucideChevronLeft,
      lucideChevronRight,
      lucideChevronsLeft,
      lucideChevronsRight,
    }),
  ],
  selector: 'app-table-pager',
  template: `
    <div class="flex items-center gap-2">
      <label hlmLabel for="table-page-size">Items per page:</label>
      <hlm-select [value]="pageSize()" (valueChange)="pageSizeChange.emit($event ?? pageSize())">
        <hlm-select-trigger buttonId="table-page-size"><hlm-select-value /></hlm-select-trigger>
        <hlm-select-content *hlmSelectPortal>
          <hlm-select-group>
            @for (size of pageSizes(); track size) {
              <hlm-select-item [value]="size">{{ size }}</hlm-select-item>
            }
          </hlm-select-group>
        </hlm-select-content>
      </hlm-select>
    </div>
    <p role="status">{{ range() }}</p>
    <div class="flex gap-1">
      @for (step of steps(); track step.label) {
        <!-- Only aria-disabled at the ends, because the last click there would drop the focus. -->
        <button
          hlmBtn
          variant="ghost"
          size="icon"
          type="button"
          [hlmTooltip]="step.label"
          [attr.aria-label]="step.label"
          [attr.aria-disabled]="step.page === page() || null"
          (click)="goTo(step.page)"
        >
          <ng-icon [name]="step.icon" />
        </button>
      }
    </div>
  `,
})
export class TablePager {
  /** 1-based. */
  readonly page = input.required<number>();
  readonly pageSize = input.required<number>();
  /** The number of rows on all pages together. */
  readonly total = input.required<number>();
  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  private readonly lastPage = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.pageSize())),
  );

  /** With the size in use, because the address can ask for any. */
  protected readonly pageSizes = computed(() =>
    [...new Set([...PAGE_SIZES, this.pageSize()])].sort((a, b) => a - b),
  );
  protected readonly range = computed(() => {
    const total = this.total();
    const end = this.page() * this.pageSize();
    const start = end - this.pageSize() + 1;
    return total ? `${start} – ${Math.min(end, total)} of ${total}` : '0 of 0';
  });
  protected readonly steps = computed(() => {
    const page = this.page();
    const last = this.lastPage();
    return [
      { label: 'First page', icon: 'lucideChevronsLeft', page: 1 },
      { label: 'Previous page', icon: 'lucideChevronLeft', page: Math.max(1, page - 1) },
      { label: 'Next page', icon: 'lucideChevronRight', page: Math.min(last, page + 1) },
      { label: 'Last page', icon: 'lucideChevronsRight', page: last },
    ];
  });

  protected goTo(page: number): void {
    if (page !== this.page()) {
      this.pageChange.emit(page);
    }
  }
}
