import { Page, SortDirection } from '../app/core/models';
import { validationFailed } from './errors';

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

interface ListFilter<T> {
  value: (item: T) => string;
  /** When set, any other value is a validation error rather than an empty result. */
  allowed?: readonly string[];
}

export interface ListDefinition<T> {
  sorts: Record<string, (item: T) => string | number>;
  defaultSort: string;
  /** Applies whatever `sort` is, not only to the default one. */
  defaultDirection: SortDirection;
  filters?: Record<string, ListFilter<T>>;
  search: (item: T) => string[];
}

/** Filters, searches, sorts and pages `items` as the query asks, or throws a 422. */
export function listPage<T extends { id: string }>(
  items: T[],
  query: URLSearchParams,
  definition: ListDefinition<T>,
): Page<T> {
  const errors: Record<string, string> = {};
  const page = readPositiveInteger(query, 'page', 1, Number.MAX_SAFE_INTEGER, errors);
  const pageSize = readPositiveInteger(query, 'pageSize', DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, errors);

  const sort = query.get('sort') ?? definition.defaultSort;
  if (!Object.hasOwn(definition.sorts, sort)) {
    errors['sort'] = `Use one of: ${Object.keys(definition.sorts).join(', ')}.`;
  }
  const direction = query.get('direction') ?? definition.defaultDirection;
  if (direction !== 'asc' && direction !== 'desc') {
    errors['direction'] = 'Use one of: asc, desc.';
  }

  let matches = items;
  for (const [name, filter] of Object.entries(definition.filters ?? {})) {
    const wanted = query.get(name);
    if (wanted === null) {
      continue;
    }
    if (filter.allowed && !filter.allowed.includes(wanted)) {
      errors[name] = `Use one of: ${filter.allowed.join(', ')}.`;
    }
    matches = matches.filter((item) => filter.value(item) === wanted);
  }

  if (Object.keys(errors).length > 0) {
    throw validationFailed(errors);
  }

  const search = query.get('search')?.trim().toLowerCase();
  if (search) {
    matches = matches.filter((item) =>
      definition.search(item).some((value) => value.toLowerCase().includes(search)),
    );
  }

  const sortValue = definition.sorts[sort];
  const sign = direction === 'desc' ? -1 : 1;
  const sorted = [...matches].sort(
    // Equal values fall back to the ID so that pages never overlap.
    (a, b) => sign * compare(sortValue(a), sortValue(b)) || compare(a.id, b.id),
  );
  const start = (page - 1) * pageSize;
  return { items: sorted.slice(start, start + pageSize), total: matches.length, page, pageSize };
}

export function compare(a: string | number, b: string | number): number {
  return typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a).localeCompare(String(b), 'en', { sensitivity: 'base' });
}

function readPositiveInteger(
  query: URLSearchParams,
  name: string,
  fallback: number,
  max: number,
  errors: Record<string, string>,
): number {
  const raw = query.get(name);
  if (raw === null) {
    return fallback;
  }
  const value = Number(raw);
  if (!/^\d+$/.test(raw) || value < 1 || value > max) {
    errors[name] =
      max === Number.MAX_SAFE_INTEGER
        ? 'Use a whole number of 1 or more.'
        : `Use a whole number from 1 to ${max}.`;
  }
  return value;
}
