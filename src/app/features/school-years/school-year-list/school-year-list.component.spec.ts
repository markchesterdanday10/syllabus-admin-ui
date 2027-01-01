import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Page, Role, SchoolYear, User } from '../../../core/models';
import { testUser } from '../../../layout/test-user';
import { FormPage, openFormPage } from '../../../shared/forms/testing';
import { TableQuery } from '../../../shared/interface/table.interface';
import { findButton } from '../../../shared/testing';
import { SchoolYearsService } from '../school-years.service';
import { schoolYearWith } from '../testing';
import { SchoolYearListComponent } from './school-year-list.component';

describe('SchoolYearListComponent', () => {
  const list = vi.fn<(query: TableQuery) => Promise<Page<SchoolYear>>>();
  let page: FormPage<SchoolYearListComponent>;

  async function open(role: Role): Promise<void> {
    list.mockReset().mockResolvedValue({
      items: [schoolYearWith()],
      total: 1,
      page: 1,
      pageSize: 10,
    });
    TestBed.configureTestingModule({
      providers: [{ provide: SchoolYearsService, useValue: { list } }],
    });
    page = openFormPage(
      SchoolYearListComponent,
      { user: signal<User | null>(testUser({ role })) },
      {},
    );
    await page.settle();
  }

  const cells = () =>
    [...page.element.querySelectorAll('td')].map(({ textContent }) => textContent.trim());

  it('lists the newest school years first', async () => {
    await open('administrator');

    expect(list).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 10,
      sort: 'startDate',
      direction: 'desc',
      filters: {},
    });
  });

  // Read as UTC midnight, the first of a month would show as the day before in the Americas.
  it.each(['America/Los_Angeles', 'UTC', 'Asia/Manila'])(
    'shows the same days in %s',
    async (timeZone) => {
      vi.stubEnv('TZ', timeZone);
      onTestFinished(() => {
        vi.unstubAllEnvs();
      });
      expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(timeZone);

      await open('administrator');

      expect(cells()).toEqual(['SY 2026-2027', 'Aug 1, 2026', 'May 31, 2027', 'Closed']);
    },
  );

  it('filters by status', async () => {
    await open('administrator');

    await page.choose('Status', 'Closed');
    await page.settle();

    expect(list).toHaveBeenLastCalledWith(
      expect.objectContaining({ filters: { status: 'closed' } }),
    );
  });

  it('lets administrators add, edit and export', async () => {
    await open('administrator');

    expect(page.element.querySelector('a[href="/school-years/new"]')).not.toBeNull();
    expect(page.element.querySelector('td a')?.getAttribute('href')).toBe('/school-years/y1/edit');
    expect(findButton(page.element, 'Export CSV')).toBeDefined();
  });

  it('is only for reading for area chairs', async () => {
    await open('area-chair');

    expect(cells()).toContain('SY 2026-2027');
    expect(page.element.querySelectorAll('a')).toHaveLength(0);
    expect(findButton(page.element, 'Export CSV')).toBeUndefined();
  });
});
