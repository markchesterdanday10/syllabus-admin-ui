import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Page } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { TableQuery } from '../../interface/table.interface';
import { TableExportComponent } from './table-export.component';

interface Row {
  name: string;
}

const query: TableQuery = {
  page: 3,
  pageSize: 10,
  sort: 'name',
  direction: 'desc',
  search: 'row',
  filters: { role: 'faculty' },
};

describe('TableExportComponent', () => {
  const notify = { apiError: vi.fn() };
  const load = vi.fn<(query: TableQuery) => Promise<Page<Row>>>();
  let files: Blob[];
  let names: string[];
  let fixture: ComponentFixture<TableExportComponent<Row>>;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    notify.apiError.mockReset();
    load.mockReset();
    files = [];
    names = [];
    // jsdom has neither object URLs nor downloads.
    vi.stubGlobal(
      'URL',
      Object.assign(class extends URL {}, {
        createObjectURL: (file: Blob) => `blob:${files.push(file)}`,
        revokeObjectURL: () => undefined,
      }),
    );
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      names.push(this.download);
    });

    TestBed.configureTestingModule({ providers: [{ provide: NotifyService, useValue: notify }] });
    fixture = TestBed.createComponent<TableExportComponent<Row>>(TableExportComponent);
    fixture.componentRef.setInput('name', 'faculty');
    fixture.componentRef.setInput('columns', [
      { key: 'name', header: 'Name', value: ({ name }: Row) => name },
    ]);
    fixture.componentRef.setInput('query', query);
    fixture.componentRef.setInput('load', load);
    fixture.componentRef.setInput('disabled', false);
    await fixture.whenStable();
    button =
      (fixture.nativeElement as HTMLElement).querySelector('button') ?? expect.fail('no button');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // By its name, because the role differs: Material's spinner is a progress bar, spartan's a status.
  const isBusy = () => button.querySelector('[aria-label="Please wait"]') !== null;

  function rows(from: number, to: number): Row[] {
    return Array.from({ length: to - from }, (_, index) => ({ name: `row ${from + index}` }));
  }

  it('downloads all pages with the same search, filters and sort', async () => {
    load.mockImplementation(({ page, pageSize }) =>
      Promise.resolve({
        items: rows((page - 1) * pageSize, Math.min(page * pageSize, 230)),
        total: 230,
        page,
        pageSize,
      }),
    );

    button.click();
    await vi.waitFor(() => expect(names).toEqual(['faculty.csv']));

    expect(load.mock.calls.map(([sent]) => sent)).toEqual(
      [1, 2, 3].map((page) => ({ ...query, page, pageSize: 100 })),
    );
    const lines = (await files[0].text()).trim().split('\r\n');
    expect(lines).toHaveLength(231);
    expect(lines[230]).toBe('"row 229"');
  });

  it('stops when rows disappear while it runs', async () => {
    load
      .mockResolvedValueOnce({ items: rows(0, 100), total: 101, page: 1, pageSize: 100 })
      .mockResolvedValueOnce({ items: [], total: 101, page: 2, pageSize: 100 });

    button.click();
    await vi.waitFor(() => expect(names).toHaveLength(1));

    expect(load).toHaveBeenCalledTimes(2);
  });

  it('shows progress, ignores more clicks, and reports a failure', async () => {
    let fail: ((error: Error) => void) | undefined;
    load.mockImplementation(() => new Promise((_, reject) => (fail = reject)));

    button.click();
    button.click();
    await vi.waitFor(() => expect(isBusy()).toBe(true));
    expect(load).toHaveBeenCalledOnce();

    const error = new Error('offline');
    fail?.(error);
    await vi.waitFor(() => expect(isBusy()).toBe(false));
    expect(notify.apiError).toHaveBeenCalledExactlyOnceWith(error);
    expect(names).toEqual([]);
  });

  it('downloads nothing after the user has left the page', async () => {
    let finish: ((page: Page<Row>) => void) | undefined;
    const answer = new Promise<Page<Row>>((resolve) => (finish = resolve));
    load.mockReturnValue(answer);

    button.click();
    fixture.destroy();
    finish?.({ items: rows(0, 100), total: 200, page: 1, pageSize: 100 });
    await answer;
    // Lets everything that waits for the answer run.
    await new Promise((resolve) => setTimeout(resolve));

    expect(load).toHaveBeenCalledOnce();
    expect(names).toEqual([]);
  });

  it('does nothing while disabled', async () => {
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();

    button.click();

    expect(load).not.toHaveBeenCalled();
  });
});
