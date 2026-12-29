import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  linkedSignal,
  resource,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Page, SortDirection } from '../../core/models';
import { LoadState } from '../load-state/load-state';
import { TableCell } from './table-cell';
import { TableExport } from './table-export';
import { readUrl, toUrl } from './table-params';
import { TableSearch } from './table-search';
import { TableConfig, TableQuery } from './table.model';

/** Rows together with the query they answer. */
interface Loaded<T> extends Page<T> {
  query: TableQuery;
}

/**
 * A list from the API with search, filters, sorting, paging and CSV export. All of its state lives
 * in the page's address, so there can be one per page.
 *
 * The table is a native one: `MatTableModule` would add 12 kB of framework code to the initial bundle.
 */
@Component({
  imports: [
    LoadState,
    MatButtonModule,
    MatFormFieldModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSelectModule,
    MatSortModule,
    NgTemplateOutlet,
    RouterLink,
    TableExport,
    TableSearch,
  ],
  selector: 'app-data-table',
  styleUrl: './data-table.scss',
  templateUrl: './data-table.html',
})
export class DataTable<T> {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly search = viewChild(TableSearch);
  private readonly firstFilter = viewChild(MatSelect);
  private readonly cells = contentChildren(TableCell);

  /** Accessible name of the table, for example "Subjects". */
  readonly label = input.required<string>();
  readonly config = input.required<TableConfig<T>>();
  readonly load = input.required<(query: TableQuery) => Promise<Page<T>>>();
  /** There is no search box without it. */
  readonly searchLabel = input<string>();
  /** Shown when the list has no rows at all. */
  readonly emptyMessage = input('Nothing here yet.');
  /** File name without its extension. There is no export button without it. */
  readonly exportName = input<string>();

  private readonly url = toSignal(this.route.queryParamMap, { requireSync: true });
  protected readonly query = computed(() => readUrl(this.url(), this.config()), {
    equal: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  });

  /** Unlike `resource.reload()`, which does nothing while a request is already on its way. */
  private readonly reloads = signal(0);

  /** Drops the answer to an earlier query, however late it arrives. */
  protected readonly list = resource({
    params: () => ({ query: this.query(), load: this.load(), reloads: this.reloads() }),
    loader: async ({ params: { query, load } }): Promise<Loaded<T>> => ({
      ...(await load(query)),
      query,
    }),
  });

  /** Undefined while loading, after an error, and for a page past the end. */
  private readonly loaded = computed(() => {
    const loaded = this.list.hasValue() ? this.list.value() : undefined;
    return loaded && loaded.query.page <= lastPageOf(loaded) ? loaded : undefined;
  });
  private readonly failed = computed(() => this.list.status() === 'error');
  protected readonly loading = computed(() => !this.loaded() && !this.failed());

  /** Keeps the current rows while the next ones load. */
  protected readonly shown = linkedSignal<
    { loaded: Loaded<T> | undefined; failed: boolean },
    Loaded<T> | undefined
  >({
    source: () => ({ loaded: this.loaded(), failed: this.failed() }),
    computation: ({ loaded, failed }, previous) =>
      failed ? undefined : (loaded ?? previous?.value),
  });
  protected readonly rows = computed(() => this.shown()?.items ?? []);

  /** Also kept after an error, so that the user can go to another page. */
  protected readonly total = linkedSignal<number | undefined, number | undefined>({
    source: () => this.shown()?.total,
    computation: (total, previous) => total ?? previous?.value,
  });

  protected readonly nothingMatches = computed(() => {
    const shown = this.shown();
    return shown?.total === 0 && isNarrowed(shown.query);
  });
  protected readonly emptyText = computed(() => {
    if (this.nothingMatches()) {
      return `Nothing matches your ${this.narrowedBy()}.`;
    }
    return this.shown()?.total === 0 ? this.emptyMessage() : null;
  });
  protected readonly clearLabel = computed(() => `Clear ${this.narrowedBy()}`);
  private readonly narrowedBy = computed(() => {
    const filters = this.config().filters?.length ? 'filters' : '';
    return [this.searchLabel() ? 'search' : '', filters].filter(Boolean).join(' and ');
  });

  protected readonly customCells = computed(
    () => new Map(this.cells().map((cell) => [cell.key(), cell.template])),
  );
  protected readonly pageSizes = [10, 25, 50];

  constructor() {
    // Rows can disappear, for example when the only one on the last page is deleted.
    effect(() => {
      const loaded = this.list.hasValue() ? this.list.value() : undefined;
      if (loaded && loaded.query.page > lastPageOf(loaded)) {
        untracked(() => this.change({ page: lastPageOf(loaded) }, { replaceUrl: true }));
      }
    });
  }

  /** Call it after changing a row. */
  reload(): void {
    this.reloads.update((count) => count + 1);
  }

  protected changeSearch(search: string): void {
    this.change({ search }, { replaceUrl: true });
  }

  protected changeFilter(key: string, value: string): void {
    this.change({ filters: { ...this.query().filters, [key]: value } });
  }

  protected changeSort({ active, direction }: Sort): void {
    // Never empty, because clearing the sort is turned off.
    this.change({ sort: active, direction: direction as SortDirection });
  }

  protected changePage({ pageIndex, pageSize }: PageEvent): void {
    this.change(pageSize === this.query().pageSize ? { page: pageIndex + 1 } : { pageSize });
  }

  protected clear(): void {
    // The button is about to disappear, which would drop the focus.
    const search = this.search();
    if (search) {
      search.clear();
    } else {
      this.firstFilter()?.focus();
    }
    this.change({ search: '', filters: {} });
  }

  /** Goes back to page 1 unless a page is given. */
  private change(changes: Partial<TableQuery>, { replaceUrl = false } = {}): void {
    if (this.isLeaving()) {
      return;
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: toUrl({ ...this.query(), page: 1, ...changes }, this.config()),
      queryParamsHandling: 'merge',
      replaceUrl,
    });
  }

  /** A late search must not cancel the opening of another page. */
  private isLeaving(): boolean {
    const navigation = this.router.currentNavigation();
    const next = navigation && (navigation.finalUrl ?? navigation.extractedUrl);
    return !!next && pathOf(this.router.serializeUrl(next)) !== pathOf(this.router.url);
  }
}

function lastPageOf<T>({ total, query }: Loaded<T>): number {
  return Math.max(1, Math.ceil(total / query.pageSize));
}

function isNarrowed({ search, filters }: TableQuery): boolean {
  return !!search || Object.keys(filters).length > 0;
}

function pathOf(url: string): string {
  return url.split('?')[0];
}
