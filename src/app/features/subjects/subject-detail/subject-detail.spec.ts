import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../../core/auth/auth.service';
import { Page, Role, Syllabus, User } from '../../../core/models';
import { testUser } from '../../../layout/test-user';
import { TableQuery } from '../../../shared/data-table/table.model';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { SyllabiService } from '../../syllabi/syllabi.service';
import { syllabusWith } from '../../syllabi/testing';
import { SubjectsService } from '../subjects.service';
import { subjectWith } from '../testing';
import { SubjectDetail } from './subject-detail';

describe('SubjectDetail', () => {
  const get = vi.fn();
  const deleteSubject = vi.fn();
  const listSyllabi = vi.fn<(query: TableQuery) => Promise<Page<Syllabus>>>();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<unknown>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('../../../shared/confirm-dialog/confirm-dialog'), 30_000);

  beforeEach(() => {
    vi.resetAllMocks();
    get.mockResolvedValue(subjectWith());
    deleteSubject.mockResolvedValue(undefined);
    listSyllabi.mockResolvedValue(pageOf(syllabusWith()));
  });

  const pageOf = (...items: Syllabus[]): Page<Syllabus> => ({
    items,
    total: items.length,
    page: 1,
    pageSize: 10,
  });

  async function open(role: Role = 'administrator'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: SubjectsService, useValue: { get, delete: deleteSubject } },
        { provide: SyllabiService, useValue: { list: listSyllabi } },
      ],
    });
    page = openFormPage(
      SubjectDetail,
      { user: signal<User | null>(testUser({ role })) },
      { apiError, success },
      { id: 's1' },
    );
    await page.settle();
  }

  const button = (root: Element, name: string) =>
    [...root.querySelectorAll('button')].find(({ textContent }) => textContent.trim() === name);

  async function confirmDelete(): Promise<void> {
    button(page.element, 'Delete')?.click();
    const dialog = await vi.waitFor(() => {
      const element = document.querySelector('mat-dialog-container');
      expect(element).not.toBeNull();
      return element as Element;
    });
    expect(dialog.textContent).toContain('WEB-101, Web Fundamentals, will be deleted.');
    button(dialog, 'Delete')?.click();
  }

  it('shows the subject, keeping the line breaks of the description', async () => {
    await open();

    expect(get).toHaveBeenCalledExactlyOnceWith('s1');
    expect(page.element.querySelector('h1')?.textContent).toBe('Web Fundamentals');
    expect([...page.element.querySelectorAll('dd')].map(({ textContent }) => textContent)).toEqual([
      'WEB-101',
      '2.5',
      'First line\nSecond line',
    ]);
  });

  it.each<Role>(['administrator', 'area-chair'])('lists its syllabi for the %s', async (role) => {
    await open(role);

    expect(listSyllabi).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 10,
      sort: 'updatedAt',
      direction: 'desc',
      filters: { subjectId: 's1' },
    });
    expect(page.element.querySelector('h2')?.textContent).toBe('Syllabi');
    const cells = [...page.element.querySelectorAll('td')];
    expect(cells.map(({ textContent }) => textContent.trim())).toEqual([
      'Web Fundamentals: Day section',
      'Sam Torres',
      'SY 2026-2027',
      'Needs review',
      'Jun 2, 2026',
    ]);
    expect(cells[0].querySelector('a')?.getAttribute('href')).toBe('/syllabi/x1');
    expect(cells[3].querySelector('app-status-chip')).not.toBeNull();
  });

  it('says so when no syllabus uses the subject', async () => {
    listSyllabi.mockResolvedValue(pageOf());
    await open();

    expect(page.element.querySelector('.empty')?.textContent).toBe(
      'No syllabi for this subject yet.',
    );
  });

  it('follows the address to another subject, dropping late answers', async () => {
    let answerFirst: ((answer: Page<Syllabus>) => void) | undefined;
    listSyllabi.mockReturnValueOnce(new Promise((resolve) => (answerFirst = resolve)));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'subjects/:id', component: SubjectDetail }],
          withComponentInputBinding(),
        ),
        { provide: AuthService, useValue: { user: signal(testUser()) } },
        { provide: SubjectsService, useValue: { get } },
        { provide: SyllabiService, useValue: { list: listSyllabi } },
      ],
    });
    const app = await RouterTestingHarness.create('/subjects/s1');
    page = new FormPage(app.fixture);
    const opened = page.element.querySelector('app-subject-detail');
    await vi.waitFor(() => expect(listSyllabi).toHaveBeenCalledOnce());

    get.mockResolvedValue(subjectWith({ id: 's2', title: 'Applied Statistics' }));
    listSyllabi.mockResolvedValue(pageOf(syllabusWith({ id: 'x2', title: 'Statistics' })));
    await app.navigateByUrl('/subjects/s2');
    const titles = () => [...page.element.querySelectorAll('td a')].map((a) => a.textContent);
    await vi.waitFor(() => expect(titles()).toEqual(['Statistics']));
    answerFirst?.(pageOf(syllabusWith()));
    await page.settle();

    expect(page.element.querySelector('app-subject-detail')).toBe(opened);
    expect(page.element.querySelector('h1')?.textContent).toBe('Applied Statistics');
    expect(titles()).toEqual(['Statistics']);
    expect(listSyllabi).toHaveBeenCalledTimes(2);
    expect(listSyllabi.mock.lastCall?.[0].filters).toEqual({ subjectId: 's2' });
  });

  it('links administrators to the edit page', async () => {
    await open();

    expect(page.element.querySelector('a[href="/subjects/s1/edit"]')?.textContent).toBe('Edit');
  });

  it('has no edit and delete for area chairs', async () => {
    await open('area-chair');

    expect(page.element.querySelector('h1')?.textContent).toBe('Web Fundamentals');
    expect(page.element.querySelector('a[href$="/edit"]')).toBeNull();
    expect(button(page.element, 'Delete')).toBeUndefined();
  });

  it('deletes after confirming and returns to the list', async () => {
    await open();
    await confirmDelete();

    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/subjects'));
    expect(deleteSubject).toHaveBeenCalledExactlyOnceWith('s1');
    expect(success).toHaveBeenCalledExactlyOnceWith('Subject deleted.');
  });

  it('stays on the page with the reason when the subject is still used', async () => {
    const refusal = apiFailure(409, {
      code: 'conflict',
      message: 'This subject is still used by a syllabus.',
    });
    deleteSubject.mockRejectedValue(refusal);
    await open();
    await confirmDelete();

    await vi.waitFor(() => expect(apiError).toHaveBeenCalledExactlyOnceWith(refusal));
    expect(success).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('shows only the message when the subject does not exist', async () => {
    get.mockRejectedValue(apiFailure(404, { code: 'not-found', message: 'Subject not found.' }));
    await open();

    expect(page.element.querySelector('[role=alert]')?.textContent.trim()).toBe(
      'Subject not found.',
    );
    expect(page.element.querySelector('h1')?.textContent).toBe('Subject');
    expect(page.element.querySelector('dl')).toBeNull();
    expect(page.element.querySelector('table')).toBeNull();
    expect(listSyllabi).not.toHaveBeenCalled();
    expect(page.element.querySelectorAll('button')).toHaveLength(0);
  });

  it('loads again after a failure', async () => {
    get.mockRejectedValueOnce(apiFailure(500, { code: 'internal-error', message: 'It broke.' }));
    await open();

    button(page.element, 'Try again')?.click();
    await page.settle();

    expect(page.element.querySelector('h1')?.textContent).toBe('Web Fundamentals');
  });
});
