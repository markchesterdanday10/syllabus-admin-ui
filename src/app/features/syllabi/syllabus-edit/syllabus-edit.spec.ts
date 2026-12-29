import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { Syllabus, User } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormPage, apiFailure } from '../../../shared/forms/testing';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { schoolYearWith } from '../../school-years/testing';
import { SubjectsService } from '../../subjects/subjects.service';
import { subjectWith } from '../../subjects/testing';
import { SyllabiService } from '../syllabi.service';
import { SyllabusForm } from '../syllabus-form/syllabus-form';
import { fileNote, linksNamed, optionsOf } from '../syllabus-form/testing';
import { syllabusWith, userWith } from '../testing';
import { SyllabusEdit } from './syllabus-edit';

const FILE = { name: 'web-fundamentals.pdf', mimeType: 'application/pdf', sizeBytes: 1000 };
const SUBJECTS = [
  subjectWith(),
  subjectWith({ id: 's2', courseCode: 'WEB-201', title: 'Mobile Apps' }),
];
/** The first is the one of `syllabusWith()`. */
const SCHOOL_YEARS = [
  schoolYearWith({ id: 'y1', title: 'SY 2026-2027', status: 'closed' }),
  schoolYearWith({ id: 'y2', title: 'SY 2027-2028', status: 'open' }),
  schoolYearWith({ id: 'y3', title: 'SY 2025-2026', status: 'closed' }),
];

describe('SyllabusEdit', () => {
  const get = vi.fn<(id: string) => Promise<Syllabus>>();
  const update = vi.fn();
  const listSubjects = vi.fn();
  const listSchoolYears = vi.fn();
  const success = vi.fn();
  const user = signal<User | null>(null);
  let fixture: ComponentFixture<SyllabusEdit>;
  let page: FormPage<SyllabusEdit>;

  beforeEach(() => {
    vi.resetAllMocks();
    user.set(userWith());
    get.mockImplementation((id) => Promise.resolve(syllabusWith({ id, title: `Title of ${id}` })));
    update.mockImplementation((id: string) => Promise.resolve({ id }));
    listSubjects.mockResolvedValue(SUBJECTS);
    listSchoolYears.mockResolvedValue(SCHOOL_YEARS);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: AuthService, useValue: { user } },
        { provide: NotifyService, useValue: { success } },
        { provide: SchoolYearsService, useValue: { listAll: listSchoolYears } },
        { provide: SubjectsService, useValue: { listAll: listSubjects } },
        { provide: SyllabiService, useValue: { get, update } },
      ],
    });
    fixture = TestBed.createComponent(SyllabusEdit);
    fixture.componentRef.setInput('areaPath', '/my-files');
    fixture.componentRef.setInput('id', 'x1');
    page = new FormPage(fixture);
  });

  const alertText = () => page.element.querySelector('[role=alert]')?.textContent.trim();
  const chosen = () =>
    [...page.element.querySelectorAll('mat-select')].map(({ textContent }) => textContent.trim());

  it('starts with the saved values, even a school year that has closed', async () => {
    expect(await page.value('Title')).toBe('Title of x1');
    expect(await page.value('Description')).toBe('First line\nSecond line');
    expect(chosen()).toEqual(['WEB-101: Web Fundamentals', 'SY 2026-2027 (closed)']);
  });

  it.each(['/my-files', '/syllabi'])('saves and opens the syllabus in %s', async (areaPath) => {
    fixture.componentRef.setInput('areaPath', areaPath);
    await page.type('Title', ' New title ');
    await page.choose('Subject', 'WEB-201: Mobile Apps');
    await page.submit();

    expect(update).toHaveBeenCalledExactlyOnceWith('x1', {
      title: 'New title',
      description: 'First line\nSecond line',
      subjectId: 's2',
      schoolYearId: 'y1',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Syllabus saved.');
    expect(TestBed.inject(Router).url).toBe(`${areaPath}/x1`);
  });

  it.each(['/my-files', '/syllabi'])('goes back to the syllabus in %s', async (areaPath) => {
    fixture.componentRef.setInput('areaPath', areaPath);
    await page.settle();

    expect(linksNamed(page, 'Syllabus')).toEqual([`${areaPath}/x1`]);
    expect(linksNamed(page, 'Cancel')).toEqual([`${areaPath}/x1`]);
  });

  it('offers the open school years and the one the syllabus has', async () => {
    expect(await optionsOf(page, 'School year')).toEqual(['SY 2026-2027 (closed)', 'SY 2027-2028']);
  });

  it('still offers the closed school year after another one was chosen', async () => {
    await page.choose('School year', 'SY 2027-2028');
    await page.choose('School year', 'SY 2026-2027 (closed)');
    await page.submit();

    expect(update).toHaveBeenCalledExactlyOnceWith(
      'x1',
      expect.objectContaining({ schoolYearId: 'y1' }),
    );
  });

  it('says what saving does before the form', async () => {
    await page.settle();

    const note = page.element.querySelector('app-page-header ~ p');
    expect(note?.textContent.trim().replace(/\s+/g, ' ')).toBe(
      'Saving sends the syllabus back to “Needs review” and keeps the current version under past versions.',
    );
    expect(note?.nextElementSibling?.querySelector('form')).not.toBeNull();
  });

  it('names the file the syllabus has and says it stays', async () => {
    get.mockResolvedValue(syllabusWith({ file: FILE }));
    await page.settle();

    expect(fileNote(page)).toBe(
      'web-fundamentals.pdf stays as it is. Replacing or removing a file is not available yet.',
    );
  });

  it('says that a file cannot be attached yet when there is none', async () => {
    await page.settle();

    expect(fileNote(page)).toBe('Attaching a file is not available yet.');
  });

  it('explains who may edit to someone who can only read, and links the syllabus', async () => {
    user.set(userWith({ id: 'u2', role: 'area-chair' }));
    fixture.componentRef.setInput('areaPath', '/syllabi');
    await page.settle();

    expect(page.element.textContent).toContain(
      'Only the author or an administrator can edit this syllabus.',
    );
    expect(linksNamed(page, 'Open the syllabus')).toEqual(['/syllabi/x1']);
    expect(page.element.querySelector('form')).toBeNull();
    expect(page.element.textContent).not.toContain('Saving sends');
  });

  it('lets an administrator edit the syllabus of someone else', async () => {
    user.set(userWith({ id: 'u1', role: 'administrator' }));

    expect(await page.value('Title')).toBe('Title of x1');
  });

  it.each([
    [404, { code: 'not-found', message: 'Syllabus not found.' } as const],
    [403, { code: 'forbidden', message: 'You do not have permission to do this.' } as const],
  ])('shows only the message of the API for a %s', async (status, body) => {
    get.mockRejectedValue(apiFailure(status, body));
    await page.settle();

    expect(alertText()).toContain(body.message);
    expect(page.element.querySelector('form')).toBeNull();
    expect(page.element.textContent).not.toContain('Saving sends');
  });

  it.each([
    ['syllabus', get],
    ['subjects', listSubjects],
    ['school years', listSchoolYears],
  ])('tries again when the %s could not be loaded', async (_what, load) => {
    load.mockRejectedValueOnce(
      apiFailure(500, { code: 'internal-error', message: 'It broke.' }) as never,
    );
    await page.settle();
    expect(alertText()).toContain('It broke.');
    expect(page.element.querySelector('form')).toBeNull();

    page.element.querySelector<HTMLButtonElement>('[role=alert] button')?.click();
    await page.settle();

    expect(alertText()).toBe('');
    expect(await page.value('Title')).toBe('Title of x1');
  });

  it('shows the syllabus of the newest address, whatever answers last', async () => {
    const answers = new Map<string, (syllabus: Syllabus) => void>();
    get.mockImplementation((id) => new Promise((resolve) => answers.set(id, resolve)));
    fixture.detectChanges();
    fixture.componentRef.setInput('id', 'x2');
    fixture.detectChanges();

    answers.get('x2')?.(syllabusWith({ id: 'x2', title: 'Second' }));
    answers.get('x1')?.(syllabusWith({ id: 'x1', title: 'First' }));

    expect(await page.value('Title')).toBe('Second');
  });

  it('starts over when the address changes to another syllabus', async () => {
    await page.type('Title', 'Not saved');

    fixture.componentRef.setInput('id', 'x2');

    expect(await page.value('Title')).toBe('Title of x2');
  });
});

describe('SyllabusForm', () => {
  it('keeps what was typed when the same syllabus arrives again', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: NotifyService, useValue: {} },
        { provide: SyllabiService, useValue: {} },
      ],
    });
    const fixture = TestBed.createComponent(SyllabusForm);
    fixture.componentRef.setInput('areaPath', '/my-files');
    fixture.componentRef.setInput('subjects', SUBJECTS);
    fixture.componentRef.setInput('schoolYears', SCHOOL_YEARS);
    fixture.componentRef.setInput('syllabus', syllabusWith());
    const form = new FormPage(fixture);
    await form.type('Title', 'Typed');

    fixture.componentRef.setInput('subjects', [...SUBJECTS]);
    fixture.componentRef.setInput('schoolYears', [...SCHOOL_YEARS]);
    fixture.componentRef.setInput('syllabus', syllabusWith());

    expect(await form.value('Title')).toBe('Typed');
  });
});
