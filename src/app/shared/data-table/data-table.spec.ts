import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { HarnessLoader } from '@angular/cdk/testing';
import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSortHarness } from '@angular/material/sort/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Page } from '../../core/models';
import { apiFailure } from '../forms/testing';
import { DataTable } from './data-table';
import { TableCell } from './table-cell';
import { TableConfig, TableQuery } from './table.model';

interface Row {
  id: number;
  name: string;
  units: number;
}

const load = vi.fn<(query: TableQuery) => Promise<Page<Row>>>();

@Component({
  imports: [DataTable, TableCell],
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
  readonly table = viewChild.required<DataTable<Row>>(DataTable);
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

/** Generous, because a search waits for a pause and the machine may be busy. */
const WAIT = { timeout: 10_000 };

describe('DataTable', () => {
  let app: RouterTestingHarness;
  let loader: HarnessLoader;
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
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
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
    loader = TestbedHarnessEnvironment.loader(app.fixture);
  }

  const element = () => app.routeNativeElement as HTMLElement;
  const url = () => TestBed.inject(Router).url;
  const lastQuery = () => load.mock.lastCall?.[0];
  const firstCell = () => element().querySelector('tbody td')?.textContent.trim();
  const rowCount = () => element().querySelectorAll('tbody tr').length;
  const textOf = (selector: string) => element().querySelector(selector)?.textContent.trim();
  const emptyText = () => textOf('.frame > [role=status]');

  function button(text: string): HTMLButtonElement {
    const buttons = [...element().querySelectorAll('button')];
    return (
      buttons.find((candidate) => candidate.textContent.includes(text)) ??
      expect.fail(`no "${text}" button`)
    );
  }

  it('shows the rows with links and custom cells in a named table', async () => {
    await open('/subjects');
    await app.fixture.whenStable();
    const cells = [...element().querySelectorAll('tbody td')].map((td) => td.textContent.trim());

    expect(rowCount()).toBe(10);
    expect(cells.slice(0, 3)).toEqual(['Row 1', '3', 'custom 1']);
    const headers = [...element().querySelectorAll('thead th[scope=col]')];
    expect(headers.map((th) => [th.textContent.trim(), th.getAttribute('aria-sort')])).toEqual([
      ['Name', 'ascending'],
      ['Units', 'none'],
      ['Custom', null],
    ]);
    expect(element().querySelector('table')?.getAttribute('aria-label')).toBe('Subjects');
    const links = [...element().querySelectorAll('tbody a')].map((a) => a.getAttribute('href'));
    expect(links.slice(0, 2)).toEqual(['/subjects/1', '/subjects/3']);
    expect(await (await loader.getHarness(MatPaginatorHarness)).getRangeLabel()).toBe(
      '1 – 10 of 45',
    );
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
    const paginator = await loader.getHarness(MatPaginatorHarness);
    expect(await paginator.getRangeLabel()).toBe('26 – 45 of 45');
    expect(await paginator.getPageSize()).toBe(25);
    expect(await (await loader.getHarness(MatInputHarness)).getValue()).toBe('row');
    expect(await (await loader.getHarness(MatSelectHarness)).getValueText()).toBe('Chair');
    const active = await (await loader.getHarness(MatSortHarness)).getActiveHeader();
    expect(await active?.getLabel()).toBe('Units');
    expect(await active?.getSortDirection()).toBe('desc');
  });

  it('puts every change in the address and goes back to page 1, except when paging', async () => {
    await open('/subjects?other=kept');
    const paginator = await loader.getHarness(MatPaginatorHarness);
    const [, units] = await (await loader.getHarness(MatSortHarness)).getSortHeaders();

    await paginator.goToNextPage();
    expect(url()).toBe('/subjects?other=kept&page=2');
    expect(firstCell()).toBe('Row 11');

    await units.click();
    expect(url()).toBe('/subjects?other=kept&sort=units&direction=asc');
    await units.click();
    expect(url()).toBe('/subjects?other=kept&sort=units&direction=desc');
    // There is no third, unsorted state.
    await units.click();
    expect(url()).toBe('/subjects?other=kept&sort=units&direction=asc');

    await paginator.goToNextPage();
    await paginator.setPageSize(25);
    expect(url()).toBe('/subjects?other=kept&sort=units&direction=asc&pageSize=25');

    await paginator.goToNextPage();
    const filter = await loader.getHarness(MatSelectHarness);
    await filter.open();
    await filter.clickOptions({ text: 'Faculty' });
    expect(url()).toContain('role=faculty');
    expect(url()).not.toMatch(/[?&]page=/);
    expect(lastQuery()).toMatchObject({ page: 1, filters: { role: 'faculty' } });

    await filter.open();
    await filter.clickOptions({ text: 'All' });
    expect(url()).not.toContain('role');
  });

  it('searches from page 1 without adding a step to the history', async () => {
    await open('/subjects?page=2');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    await (await loader.getHarness(MatInputHarness)).setValue('web');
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
    expect(await (await loader.getHarness(MatInputHarness)).getValue()).toBe('');
  });

  it('keeps the rows until the next ones arrive and drops late answers', async () => {
    await open('/subjects');
    await app.fixture.whenStable();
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
    await app.fixture.whenStable();
    let finishOlder: (() => void) | undefined;
    load.mockImplementationOnce((query) => {
      const older = answer(query);
      return new Promise((resolve) => (finishOlder = () => resolve(older)));
    });
    page.table().reload();
    await vi.waitFor(() => expect(finishOlder).toBeDefined(), WAIT);

    total = 44;
    page.table().reload();
    await vi.waitFor(() => expect(textOf('mat-paginator [role=status]')).toContain('of 44'), WAIT);
    finishOlder?.();
    await app.fixture.whenStable();

    expect(textOf('mat-paginator [role=status]')).toContain('of 44');
  });

  it('does not let a late search stop another page from opening', async () => {
    await open('/subjects');
    await (await loader.getHarness(MatInputHarness)).setValue('web');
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
    await app.fixture.whenStable();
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
    const paginator = await loader.getHarness(MatPaginatorHarness);

    await paginator.goToNextPage();
    expect(textOf('[role=alert]')).toContain('It broke.');
    expect(rowCount()).toBe(0);
    expect(emptyText()).toBe('');

    button('Try again').click();
    await app.fixture.whenStable();
    expect(textOf('[role=alert]')).toBe('');
    expect(firstCell()).toBe('Row 11');
  });

  it('says so when there is nothing at all', async () => {
    total = 0;
    await open('/subjects');
    await app.fixture.whenStable();

    expect(emptyText()).toBe('No subjects yet.');
    expect(element().textContent).not.toContain('Clear');
    expect(button('Export CSV').getAttribute('aria-disabled')).toBe('true');
  });

  it('offers to clear the search and filters when nothing matches', async () => {
    total = 0;
    await open('/subjects?search=zzz&role=chair&sort=units&direction=asc');
    await app.fixture.whenStable();
    expect(emptyText()).toBe('Nothing matches your search and filters.');

    total = 45;
    button('Clear search and filters').click();
    await app.fixture.whenStable();

    expect(url()).toBe('/subjects?sort=units&direction=asc');
    expect(emptyText()).toBe('');
    expect(rowCount()).toBe(10);
    const search = await loader.getHarness(MatInputHarness);
    expect(await search.getValue()).toBe('');
    expect(await search.isFocused()).toBe(true);
  });

  it('works without a search box', async () => {
    total = 0;
    await open('/subjects?role=chair');
    page.searchLabel.set(undefined);
    await app.fixture.whenStable();
    expect(element().querySelector('input')).toBeNull();

    button('Clear filters').click();
    await app.fixture.whenStable();

    expect(url()).toBe('/subjects');
    expect(await (await loader.getHarness(MatSelectHarness)).isFocused()).toBe(true);
  });
});
