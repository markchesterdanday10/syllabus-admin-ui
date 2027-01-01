import { HttpParams } from '@angular/common/http';
import { ParamMap, Params } from '@angular/router';
import { SortDirection } from '../../core/models';
import { MAX_PAGE_SIZE } from '../constant/page-size.constant';
import { TableConfig, TableQuery } from '../interface/table.interface';
import { DEFAULT_PAGE_SIZE } from './table-params.constant';

/** The query for the API. */
export function toHttpParams(query: TableQuery): HttpParams {
  const { filters, search, ...rest } = query;
  return new HttpParams({ fromObject: { ...filters, ...rest, ...(search ? { search } : {}) } });
}

/** Reads the page's address. Values the API would refuse are ignored. */
export function readUrl<T>(url: ParamMap, config: TableConfig<T>): TableQuery {
  const sorts = config.columns.filter(({ sortable }) => sortable).map(({ key }) => key);
  const sort = url.get('sort');
  const search = url.get('search')?.trim();
  const filters: Record<string, string> = {};
  for (const { key, options } of config.filters ?? []) {
    const value = url.get(key);
    if (value !== null && options.some((option) => option.value === value)) {
      filters[key] = value;
    }
  }
  return {
    page: readNumber(url.get('page'), Number.MAX_SAFE_INTEGER) ?? 1,
    pageSize: readNumber(url.get('pageSize'), MAX_PAGE_SIZE) ?? DEFAULT_PAGE_SIZE,
    sort: sort !== null && sorts.includes(sort) ? sort : config.defaultSort.key,
    direction: readDirection(url.get('direction')) ?? config.defaultSort.direction,
    ...(search ? { search } : {}),
    filters,
  };
}

/** The other way around. Defaults are null, which removes them from the address. */
export function toUrl<T>(query: TableQuery, config: TableConfig<T>): Params {
  const { defaultSort, filters = [] } = config;
  const isDefaultSort = query.sort === defaultSort.key && query.direction === defaultSort.direction;
  return {
    ...Object.fromEntries(filters.map(({ key }) => [key, query.filters[key] || null])),
    page: query.page === 1 ? null : query.page,
    pageSize: query.pageSize === DEFAULT_PAGE_SIZE ? null : query.pageSize,
    sort: isDefaultSort ? null : query.sort,
    direction: isDefaultSort ? null : query.direction,
    search: query.search || null,
  };
}

function readNumber(value: string | null, max: number): number | null {
  const number = Number(value);
  return value !== null && /^[1-9]\d*$/.test(value) && number <= max ? number : null;
}

function readDirection(value: string | null): SortDirection | null {
  return value === 'asc' || value === 'desc' ? value : null;
}
