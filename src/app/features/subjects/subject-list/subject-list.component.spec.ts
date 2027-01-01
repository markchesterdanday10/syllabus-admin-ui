import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Page, Role, Subject, User } from '../../../core/models';
import { testUser } from '../../../layout/test-user';
import { FormPage, openFormPage } from '../../../shared/forms/testing';
import { TableQuery } from '../../../shared/interface/table.interface';
import { findButton } from '../../../shared/testing';
import { SubjectsService } from '../subjects.service';
import { subjectWith } from '../testing';
import { SubjectListComponent } from './subject-list.component';

describe('SubjectListComponent', () => {
  const list = vi.fn<(query: TableQuery) => Promise<Page<Subject>>>();
  let page: FormPage<SubjectListComponent>;

  async function open(role: Role): Promise<void> {
    list.mockReset().mockResolvedValue({
      items: [subjectWith()],
      total: 1,
      page: 1,
      pageSize: 10,
    });
    TestBed.configureTestingModule({
      providers: [{ provide: SubjectsService, useValue: { list } }],
    });
    page = openFormPage(
      SubjectListComponent,
      { user: signal<User | null>(testUser({ role })) },
      {},
    );
    await page.settle();
  }

  it('lists the subjects by course code, each linking to its page', async () => {
    await open('administrator');

    expect(list).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 10,
      sort: 'courseCode',
      direction: 'asc',
      filters: {},
    });
    const cells = [...page.element.querySelectorAll('td')];
    expect(cells.map(({ textContent }) => textContent.trim())).toEqual([
      'WEB-101',
      'Web Fundamentals',
      '2.5',
    ]);
    expect(cells[0].querySelector('a')?.getAttribute('href')).toBe('/subjects/s1');
  });

  it('lets administrators add and export', async () => {
    await open('administrator');

    expect(page.element.querySelector('a[href="/subjects/new"]')?.textContent).toBe('Add subject');
    expect(findButton(page.element, 'Export CSV')).toBeDefined();
  });

  it('has no add and export for area chairs', async () => {
    await open('area-chair');

    expect(page.element.querySelector('td a')?.getAttribute('href')).toBe('/subjects/s1');
    expect(page.element.querySelector('a[href="/subjects/new"]')).toBeNull();
    expect(findButton(page.element, 'Export CSV')).toBeUndefined();
  });
});
