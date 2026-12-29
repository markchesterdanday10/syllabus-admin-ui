import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { Router } from '@angular/router';
import { Role, User } from '../../../core/models';
import { testUser } from '../../../layout/test-user';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { SubjectsService } from '../subjects.service';
import { subjectWith } from '../testing';
import { SubjectDetail } from './subject-detail';

describe('SubjectDetail', () => {
  const get = vi.fn();
  const deleteSubject = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<SubjectDetail>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('../../../shared/confirm-dialog/confirm-dialog'), 30_000);

  beforeEach(() => {
    vi.resetAllMocks();
    get.mockResolvedValue(subjectWith());
    deleteSubject.mockResolvedValue(undefined);
  });

  async function open(role: Role = 'administrator'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: SubjectsService, useValue: { get, delete: deleteSubject } },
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

  it('links administrators to the edit page', async () => {
    await open();

    expect(page.element.querySelector('a[href="/subjects/s1/edit"]')?.textContent).toBe('Edit');
  });

  it('has no edit and delete for area chairs', async () => {
    await open('area-chair');

    expect(page.element.querySelector('h1')?.textContent).toBe('Web Fundamentals');
    expect(page.element.querySelector('a[href$="/edit"]')).toBeNull();
    expect(page.element.querySelectorAll('button')).toHaveLength(0);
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
