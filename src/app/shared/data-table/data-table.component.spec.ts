import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Page } from '../../core/models';
import { FormPage, apiFailure } from '../forms/testing';
import { TableConfig, TableQuery } from '../interface/table.interface';
import { findButton, press, textOf } from '../testing';
import { DataTableComponent } from './data-table.component';
import { TableCellDirective } from './table-cell.directive';

interface Row {
  id: number;
  name: string;
  units: number;
}

const load = vi.fn<(query: TableQuery) => Promise<Page<Row>>>();

@Component({
  imports: [DataTableComponent, TableCellDirective],
  selector: 'app-list-page',
  template: `
    <app-data-table
      label="Subjects"
      [config]="config"
      [load]="load"
      [searchLabel]="searchLabel()"
      emptyMessage="No subjects yet."
      exportName="subjects"
    >
      <ng-template appTableCell="custom" let-row
        ><b>custom {{ row.id }}</b></ng-template
      >
    </app-data-table>
  `,
})
class ListPage {
  readonly table = viewChild.required<DataTableComponent<Row>>(DataTableComponent);
  readonly searchLabel = signal<string | undefined>('Search subjects');
  readonly load = load;
  readonly config: TableConfig<Row> = {
    columns: [
      {
        key: 'name',
        header: 'Name',
        value: ({ name }) => name,
        sortable: true,
        link: ({ id }) => (id === 2 ? null : `/subjects/${id}`),
      },
      { key: 'units', header: 'Units', value: ({ units }) => String(units), sortable: true },
      { key: 'custom', header: 'Custom', value: () => 'exported' },
    ],
    filters: [
      {
        key: 'role',
        label: 'Role',
        options: [
          { value: 'faculty', label: 'Faculty' },
          { value: 'chair', label: 'Chair' },
        ],
      },
    ],
    defaultSort: { key: 'name', direction: 'asc' },
  };
}

@Component({ selector: 'app-other-page', template: '' })
class OtherPage {}

const SEARCH = 'Search subjects';
const PAGE_SIZE = 'Items per page:';

/** Generous, because a search waits for a pause and the machine may be busy. */
const WAIT = { timeout: 10_000 };

describe('DataTableComponent', () => {
  let app: RouterTestingHarness;
  let fields: FormPage<unknown>;
  let page: ListPage;
  let total: number;
  let openSlowPage: (() => void) | undefined;

  beforeEach(() => {
    total = 45;
    load.mockReset().mockImplementation((query) => Promise.resolve(answer(query)));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'subjects', component: ListPage },
          {
            path: 'slow',
            component: OtherPage,
            canActivate: [() => new Promise((resolve) => (openSlowPage = () => resolve(true)))],
          },
          { path: '**', component: OtherPage },
        ]),
      ],
    });
  });

  /** Names each row after its place in the whole list. */
  function answer({ page, pageSize }: TableQuery): Page<Row> {
    const start = (page - 1) * pageSize;
    const length = Math.max(0, Math.min(pageSize, total - start));
    const items = Array.from({ length }, (_, index) => ({
      id: start + index + 1,
      name: `Row ${start + index + 1}`,
      units: 3,
    }));
    return { items, total, page, pageSize };
  }

  async function open(url: string): Promise<void> {
    app = await RouterTestingHarness.create();
    page = await app.navigateByUrl(url, ListPage);
    fields = new FormPage(app.fixture);
    await app.fixture.whenStable();
  }

  const element = () => app.routeNativeElement as HTMLElement;
  const url = () => TestBed.inject(Router).url;
  const lastQuery = () => load.mock.lastCall?.[0];
  const firstCell = () => element().querySelector('tbody td')?.textContent.trim();
  const rowCount = () => element().querySelectorAll('tbody tr').length;
  const alertText = () => element().querySelector('[role=alert]')?.textContent.trim();
  const statuses = () => [...element().querySelectorAll('[role=status]')].map(textOf);
  /** The rows on screen, such as "1 – 10 of 45". */
  const range = () => statuses().find((text) => / of \d+$/.test(text));
  /** Empty while there are rows, and undefined without a place to announce that there are none. */
  const emptyText = () => statuses().find((text) => text !== range());
  /** Each column with its `aria-sort`. */
  const headers = () =>
    [...element().querySelectorAll('thead th[scope=col]')].map((th) => [
      textOf(th),
      th.getAttribute('aria-sort'),
    ]);

  /** Presses a button of the list and waits for the rows. */
  async function pressAndLoad(name: string): Promise<void> {
    press(element(), name);
    await app.fixture.whenStable();
  }

  async function sortBy(column: string): Promise<void> {
    press(element().querySelector('thead') ?? expect.fail('no header'), column);
    await app.fixture.whenStable();
  }

  it('shows the rows with links and custom cells in a named table', async () => {
    await open('/subjects');
    const cells = [...element().querySelectorAll('tbody td')].map((td) => td.textContent.trim());

    expect(rowCount()).toBe(10);
    expect(cells.slice(0, 3)).toEqual(['Row 1', '3', 'custom 1']);
    expect(headers()).toEqual([
      ['Name', 'ascending'],
      ['Units', 'none'],
      ['Custom', null],
    ]);
    expect(element().querySelector('table')?.getAttribute('aria-label')).toBe('Subjects');
    const links = [...element().querySelectorAll('tbody a')].map((a) => a.getAttribute('href'));
    expect(links.slice(0, 2)).toEqual(['/subjects/1', '/subjects/3']);
    expect(range()).toBe('1 – 10 of 45');
  });

  it('restores the whole list from its address', async () => {
    await open('/subjects?page=2&pageSize=25&sort=units&direction=desc&search=row&role=chair');

    expect(load).toHaveBeenCalledExactlyOnceWith({
      page: 2,
      pageSize: 25,
      sort: 'units',
      direction: 'desc',
      search: 'row',
      filters: { role: 'chair' },
    });
    expect(range()).toBe('26 – 45 of 45');
    expect(await fields.value(PAGE_SIZE)).toBe('25');
    expect(await fields.value(SEARCH)).toBe('row');
    expect(await fields.value('Role')).toBe('Chair');
    expect(headers()).toEqual([
      ['Name', 'none'],
      ['Units', 'descending'],
      ['Custom', null],
    ]);
  });

  it('puts every change in the address and goes back to page 1, except when paging', async () => {
    await open('/subjects?other=kept');

    await pressAndLoad('Next page');
    expect(url()).toBe('/subjects?other=kept&page=2');
    expect(firstCell()).toBe('Row 11');

    await sortBy('Units');
    expect(url()).toBe('/subjects?other=kept&sort=units&direction=asc');
    await sortBy('Units');
    expect(url()).toBe('/subjects?other=kept&sort=units&direction=desc');
    // There is no third, unsorted state.
    await sortBy('Units');
    expect(url()).toBe('/subjects?other=kept&sort=units&direction=asc');

    await pressAndLoad('Next page');
    expect(url()).toContain('page=2');
    await fields.choose(PAGE_SIZE, '25');
    expect(url()).toBe('/subjects?other=kept&sort=units&direction=asc&pageSize=25');

    await pressAndLoad('Next page');
    expect(url()).toContain('page=2');
    await fields.choose('Role', 'Faculty');
    expect(url()).toContain('role=faculty');
    expect(url()).not.toMatch(/[?&]page=/);
    expect(lastQuery()).toMatchObject({ page: 1, filters: { role: 'faculty' } });

    await fields.choose('Role', 'All');
    expect(url()).not.toContain('role');
  });

  it('starts ascending when another column was sorted descending', async () => {
    await open('/subjects?sort=units&direction=desc');

    await sortBy('Name');

    expect(lastQuery()).toMatchObject({ sort: 'name', direction: 'asc' });
  });

  it('moves between pages, and not past the first or last one', async () => {
    await open('/subjects');

    await pressAndLoad('Last page');
    expect(url()).toBe('/subjects?page=5');
    expect(range()).toBe('41 – 45 of 45');
    load.mockClear();
    await pressAndLoad('Next page');
    await pressAndLoad('Last page');
    // The address alone would not show it: the list comes back from a page past the end by itself.
    expect(load).not.toHaveBeenCalled();
    expect(url()).toBe('/subjects?page=5');

    await pressAndLoad('Previous page');
    expect(url()).toBe('/subjects?page=4');
    await pressAndLoad('First page');
    expect(url()).toBe('/subjects');
    expect(load).toHaveBeenCalledTimes(2);
    await pressAndLoad('Previous page');
    await pressAndLoad('First page');
    expect(load).toHaveBeenCalledTimes(2);
    expect(url()).toBe('/subjects');
  });

  it('searches from page 1 without adding a step to the history', async () => {
    await open('/subjects?page=2');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    await fields.type(SEARCH, 'web');
    await vi.waitFor(() => expect(lastQuery()).toMatchObject({ page: 1, search: 'web' }), WAIT);

    expect(url()).toBe('/subjects?search=web');
    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate.mock.lastCall?.[1]?.replaceUrl).toBe(true);
  });

  it('follows an address that changes from outside, such as Back', async () => {
    await open('/subjects?page=3&search=row');

    await app.navigateByUrl('/subjects');
    await app.fixture.whenStable();

    expect(firstCell()).toBe('Row 1');
    expect(await fields.value(SEARCH)).toBe('');
  });

  it('keeps the rows until the next ones arrive and drops late answers', async () => {
    await open('/subjects');
    const answers = new Map<number, () => void>();
    load.mockImplementation(
      (query) => new Promise((resolve) => answers.set(query.page, () => resolve(answer(query)))),
    );

    await app.navigateByUrl('/subjects?page=2');
    await vi.waitFor(() => expect(answers.has(2)).toBe(true), WAIT);
    expect(firstCell()).toBe('Row 1');
    expect(element().querySelector('table')?.getAttribute('aria-busy')).toBe('true');

    await app.navigateByUrl('/subjects?page=3');
    await vi.waitFor(() => expect(answers.has(3)).toBe(true), WAIT);
    answers.get(3)?.();
    await vi.waitFor(() => expect(firstCell()).toBe('Row 21'), WAIT);

    answers.get(2)?.();
    await app.fixture.whenStable();
    expect(firstCell()).toBe('Row 21');
  });

  it('reloads even while an older request is still running', async () => {
    await open('/subjects');
    let finishOlder: (() => void) | undefined;
    load.mockImplementationOnce((query) => {
      const older = answer(query);
      return new Promise((resolve) => (finishOlder = () => resolve(older)));
    });
    page.table().reload();
    await vi.waitFor(() => expect(finishOlder).toBeDefined(), WAIT);

    total = 44;
    page.table().reload();
    await vi.waitFor(() => expect(range()).toContain('of 44'), WAIT);
    finishOlder?.();
    await app.fixture.whenStable();

    expect(range()).toContain('of 44');
  });

  it('does not let a late search stop another page from opening', async () => {
    await open('/subjects');
    await fields.type(SEARCH, 'web');
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate');
    const leaving = router.navigateByUrl('/slow');

    // Long enough for the search to be reported while the other page is still loading.
    await new Promise((resolve) => setTimeout(resolve, 600));
    openSlowPage?.();
    await leaving;

    expect(url()).toBe('/slow');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('goes to the last page when the requested one no longer exists', async () => {
    total = 21;
    await open('/subjects?page=3');
    expect(rowCount()).toBe(1);

    // The only row of page 3 is deleted.
    total = 20;
    page.table().reload();
    await vi.waitFor(() => expect(url()).toBe('/subjects?page=2'), WAIT);
    await app.fixture.whenStable();

    expect(firstCell()).toBe('Row 11');
    expect(rowCount()).toBe(10);
  });

  it('shows an error in place of the rows and tries again', async () => {
    await open('/subjects');
    load.mockRejectedValueOnce(apiFailure(500, { code: 'internal-error', message: 'It broke.' }));

    await pressAndLoad('Next page');
    expect(alertText()).toContain('It broke.');
    expect(rowCount()).toBe(0);
    expect(emptyText()).toBe('');

    await pressAndLoad('Try again');
    expect(alertText()).toBe('');
    expect(firstCell()).toBe('Row 11');
  });

  it('says so when there is nothing at all', async () => {
    total = 0;
    await open('/subjects');

    expect(emptyText()).toBe('No subjects yet.');
    expect(range()).toBe('0 of 0');
    expect(findButton(element(), 'Clear search and filters')).toBeUndefined();
    expect(findButton(element(), 'Export CSV')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('offers to clear the search and filters when nothing matches', async () => {
    total = 0;
    await open('/subjects?search=zzz&role=chair&sort=units&direction=asc');
    expect(emptyText()).toBe('Nothing matches your search and filters.');

    total = 45;
    await pressAndLoad('Clear search and filters');

    expect(url()).toBe('/subjects?sort=units&direction=asc');
    expect(emptyText()).toBe('');
    expect(rowCount()).toBe(10);
    expect(await fields.value(SEARCH)).toBe('');
    expect(await fields.isFocused(SEARCH)).toBe(true);
  });

  it('works without a search box', async () => {
    total = 0;
    await open('/subjects?role=chair');
    page.searchLabel.set(undefined);
    await app.fixture.whenStable();
    expect(fields.labels()).toEqual(['Role', PAGE_SIZE]);

    await pressAndLoad('Clear filters');

    expect(url()).toBe('/subjects');
    expect(await fields.isFocused('Role')).toBe(true);
  });
});
