import { convertToParamMap } from '@angular/router';
import { TableConfig, TableQuery } from '../interface/table.interface';
import { readUrl, toHttpParams, toUrl } from './table-params';

const config: TableConfig<{ name: string }> = {
  columns: [
    { key: 'name', header: 'Name', value: ({ name }) => name, sortable: true },
    { key: 'email', header: 'Email', value: ({ name }) => name },
  ],
  filters: [{ key: 'role', label: 'Role', options: [{ value: 'faculty', label: 'Faculty' }] }],
  // Not a column of its own.
  defaultSort: { key: 'updatedAt', direction: 'desc' },
};

const defaults: TableQuery = {
  page: 1,
  pageSize: 10,
  sort: 'updatedAt',
  direction: 'desc',
  filters: {},
};

const read = (url: Record<string, string>) => readUrl(convertToParamMap(url), config);

describe('readUrl', () => {
  it('uses the defaults for an address without a query', () => {
    expect(read({})).toEqual(defaults);
  });

  it('reads everything the table can change', () => {
    expect(
      read({
        page: '3',
        pageSize: '25',
        sort: 'name',
        direction: 'asc',
        search: ' ana ',
        role: 'faculty',
      }),
    ).toEqual({
      page: 3,
      pageSize: 25,
      sort: 'name',
      direction: 'asc',
      search: 'ana',
      filters: { role: 'faculty' },
    });
  });

  it.each<Record<string, string>>([
    { page: '0' },
    { page: '-1' },
    { page: '1.5' },
    { page: '1e3' },
    { page: 'two' },
    { page: '' },
    { page: '99999999999999999999' },
    { pageSize: '0' },
    { pageSize: '101' },
    { sort: 'nonsense' },
    { sort: 'email' },
    { direction: 'up' },
    { search: '  ' },
    { role: 'dean' },
    { role: '' },
    { unrelated: 'x' },
  ])('ignores %o', (url) => {
    expect(read(url)).toEqual(defaults);
  });
});

describe('toUrl', () => {
  it('removes defaults from the address', () => {
    expect(toUrl(defaults, config)).toEqual({
      page: null,
      pageSize: null,
      sort: null,
      direction: null,
      search: null,
      role: null,
    });
  });

  it('writes what readUrl reads', () => {
    const query: TableQuery = {
      page: 2,
      pageSize: 50,
      sort: 'updatedAt',
      direction: 'asc',
      search: 'a&b=c',
      filters: { role: 'faculty' },
    };
    const url = Object.fromEntries(
      Object.entries(toUrl(query, config)).map(([key, value]) => [key, String(value)]),
    );

    expect(read(url)).toEqual(query);
  });
});

describe('toHttpParams', () => {
  it('always sends paging and sorting, and flattens the filters', () => {
    expect(
      toHttpParams({ ...defaults, search: 'ana+1', filters: { role: 'faculty' } }).toString(),
    ).toBe('role=faculty&page=1&pageSize=10&sort=updatedAt&direction=desc&search=ana%2B1');
  });

  it('leaves out an empty search', () => {
    expect(toHttpParams({ ...defaults, search: '' }).has('search')).toBe(false);
  });
});
