import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Page, Role, User } from '../../../core/models';
import { testUser } from '../../../layout/test-user';
import { FormPage, openFormPage } from '../../../shared/forms/testing';
import { TableQuery } from '../../../shared/interface/table.interface';
import { findButton } from '../../../shared/testing';
import { FacultyService } from '../faculty.service';
import { FacultyListComponent } from './faculty-list.component';

describe('FacultyListComponent', () => {
  const list = vi.fn<(query: TableQuery) => Promise<Page<User>>>();
  let page: FormPage<FacultyListComponent>;

  async function open(role: Role, ...people: User[]): Promise<void> {
    list
      .mockReset()
      .mockResolvedValue({ items: people, total: people.length, page: 1, pageSize: 10 });
    TestBed.configureTestingModule({
      providers: [{ provide: FacultyService, useValue: { list } }],
    });
    page = openFormPage(
      FacultyListComponent,
      { user: signal<User | null>(testUser({ role })) },
      {},
    );
    await page.settle();
  }

  const texts = (selector: string) =>
    [...page.element.querySelectorAll(selector)].map(({ textContent }) => textContent.trim());
  /** The labels between the search box and the page size. */
  const filters = () => page.labels().slice(1, -1);
  const canExport = () => findButton(page.element, 'Export CSV') !== undefined;

  it('lists people by name, each linking to their page', async () => {
    const joined = '2026-01-01T12:00:00.000Z';
    await open('administrator', testUser({ id: 'user-2', role: 'area-chair', createdAt: joined }));

    expect(list).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 10,
      sort: 'name',
      direction: 'asc',
      filters: {},
    });
    expect(texts('h1')).toEqual(['Faculty']);
    expect(texts('th')).toEqual([
      'Name',
      'Employee ID',
      'Email',
      'Department',
      'Role',
      'Date joined',
    ]);
    expect(texts('td')).toEqual([
      'Juan Dela Cruz, MSIT',
      '2020-0001',
      'juan@example.com',
      'Web and Mobile Application Development',
      'Area Chair',
      'Jan 1, 2026',
    ]);
    expect(page.element.querySelector('td a')?.getAttribute('href')).toBe('/faculty/user-2');
  });

  it('sorts by everything but the email', async () => {
    await open('administrator');

    expect(texts('th[aria-sort]')).toEqual([
      'Name',
      'Employee ID',
      'Department',
      'Role',
      'Date joined',
    ]);
  });

  it('lets administrators export, and filter by department and role', async () => {
    await open('administrator', testUser());
    expect(filters()).toEqual(['Department', 'Role']);
    expect(canExport()).toBe(true);

    await page.choose('Department', 'Business Analytics');
    await page.choose('Role', 'Area Chair');

    await vi.waitFor(() =>
      expect(list.mock.lastCall?.[0].filters).toEqual({
        department: 'business-analytics',
        role: 'area-chair',
      }),
    );
  });

  it('only lets area chairs filter by role', async () => {
    await open('area-chair', testUser());

    expect(filters()).toEqual(['Role']);
    expect(canExport()).toBe(false);
  });
});
