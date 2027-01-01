import { Page } from '../../core/models';
import { TableQuery } from '../interface/table.interface';
import { MAX_PAGE_SIZE } from './table-params';

/** Loads every row that matches, page by page. `isCancelled` is asked before each page. */
export async function loadAll<T>(
  load: (query: TableQuery) => Promise<Page<T>>,
  query: Omit<TableQuery, 'page' | 'pageSize'>,
  isCancelled: () => boolean = () => false,
): Promise<T[]> {
  const rows: T[] = [];
  for (let page = 1; !isCancelled(); page++) {
    const { items, total } = await load({ ...query, page, pageSize: MAX_PAGE_SIZE });
    rows.push(...items);
    if (items.length === 0 || rows.length >= total) {
      break;
    }
  }
  return rows;
}
