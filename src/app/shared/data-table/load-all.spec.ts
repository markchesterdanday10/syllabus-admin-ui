import { Page } from '../../core/models';
import { TableQuery } from '../interface/table.interface';
import { loadAll } from './load-all';

const query = { sort: 'name', direction: 'asc', filters: { status: 'open' } } as const;

describe('loadAll', () => {
  /** An API with this many rows, which can lose some between two requests. */
  function apiWith(total: number, totalAfterFirstPage = total) {
    return vi.fn(async ({ page, pageSize }: TableQuery): Promise<Page<number>> => {
      const rows = Array.from({ length: page === 1 ? total : totalAfterFirstPage }, (_, i) => i);
      const start = (page - 1) * pageSize;
      return { items: rows.slice(start, start + pageSize), total, page, pageSize };
    });
  }

  it('collects the rows of every page', async () => {
    const load = apiWith(230);

    expect(await loadAll(load, query)).toHaveLength(230);
    expect(load.mock.calls.map(([sent]) => sent)).toEqual([
      { ...query, page: 1, pageSize: 100 },
      { ...query, page: 2, pageSize: 100 },
      { ...query, page: 3, pageSize: 100 },
    ]);
  });

  it('asks once when the rows fit on one page, or there are none', async () => {
    const full = apiWith(100);
    const empty = apiWith(0);

    expect(await loadAll(full, query)).toHaveLength(100);
    expect(await loadAll(empty, query)).toEqual([]);
    expect(full).toHaveBeenCalledTimes(1);
    expect(empty).toHaveBeenCalledTimes(1);
  });

  it('ends when rows disappear while loading', async () => {
    expect(await loadAll(apiWith(150, 100), query)).toHaveLength(100);
  });

  it('stops asking once cancelled', async () => {
    const load = apiWith(230);

    await loadAll(load, query, () => load.mock.calls.length === 1);

    expect(load).toHaveBeenCalledTimes(1);
  });
});
