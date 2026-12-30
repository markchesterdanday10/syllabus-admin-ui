import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { schoolYearWith } from '../../school-years/testing';
import { SubjectsService } from '../../subjects/subjects.service';
import { subjectWith } from '../../subjects/testing';
import { SyllabiService } from '../syllabi.service';
import { fileNote, linksNamed } from '../syllabus-form/testing';
import { SyllabusNew } from './syllabus-new';

const MY_FILES = { areaPath: '/my-files', areaName: 'My files' };
const SYLLABI = { areaPath: '/syllabi', areaName: 'Syllabi' };

describe('SyllabusNew', () => {
  const create = vi.fn();
  const listSubjects = vi.fn();
  const listSchoolYears = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    create.mockResolvedValue({ id: 'x9' });
    listSubjects.mockResolvedValue([
      subjectWith(),
      subjectWith({ id: 's2', courseCode: 'WEB-201', title: 'Mobile Apps' }),
    ]);
    listSchoolYears.mockResolvedValue([
      schoolYearWith({ id: 'y3', title: 'SY 2027-2028', status: 'open' }),
      schoolYearWith({ id: 'y2', title: 'SY 2026-2027', status: 'open' }),
      schoolYearWith({ id: 'y1', title: 'SY 2025-2026', status: 'closed' }),
    ]);
    TestBed.configureTestingModule({
      providers: [
        { provide: SchoolYearsService, useValue: { listAll: listSchoolYears } },
        { provide: SubjectsService, useValue: { listAll: listSubjects } },
        { provide: SyllabiService, useValue: { create } },
      ],
    });
  });

  const open = (area = MY_FILES) => openFormPage(SyllabusNew, {}, { apiError, success }, area);

  async function fillIn(page: FormPage<SyllabusNew>): Promise<void> {
    await page.type('Title', ' Day section ');
    await page.choose('Subject', 'WEB-201: Mobile Apps');
    await page.choose('School year', 'SY 2026-2027');
    await page.type('Description', ' First line\nSecond line ');
  }

  it('asks for every field and focuses the first one', async () => {
    const page = open();
    await page.submit();

    expect(await page.errors('Title')).toEqual(['Enter the title.']);
    expect(await page.errors('Subject')).toEqual(['Choose a subject.']);
    expect(await page.errors('School year')).toEqual(['Choose a school year.']);
    expect(await page.errors('Description')).toEqual(['Enter a description.']);
    expect(await page.isFocused('Title')).toBe(true);
    expect(create).not.toHaveBeenCalled();
  });

  it.each([
    ['Title', '   ', 'Enter the title.'],
    ['Title', 'x'.repeat(201), 'Use at most 200 characters.'],
    ['Description', '   ', 'Enter a description.'],
    ['Description', 'x'.repeat(5001), 'Use at most 5000 characters.'],
  ])('checks %s (%#)', async (label, text, message) => {
    const page = open();
    await fillIn(page);
    await page.type(label, text);

    await page.submit();

    expect(await page.errors(label)).toEqual([message]);
    expect(create).not.toHaveBeenCalled();
  });

  it('accepts text at the limits, not counting the spaces around it', async () => {
    const page = open();
    await fillIn(page);
    await page.type('Title', ` ${'x'.repeat(200)} `);
    await page.type('Description', ` ${'x'.repeat(5000)} `);

    await page.submit();

    expect(create).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ title: 'x'.repeat(200), description: 'x'.repeat(5000) }),
    );
  });

  it.each([MY_FILES, SYLLABI])('adds the syllabus and opens it in $areaName', async (area) => {
    const page = open(area);
    await fillIn(page);
    await page.submit();

    expect(create).toHaveBeenCalledExactlyOnceWith({
      title: 'Day section',
      description: 'First line\nSecond line',
      subjectId: 's2',
      schoolYearId: 'y2',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Syllabus added.');
    expect(TestBed.inject(Router).url).toBe(`${area.areaPath}/x9`);
  });

  it.each([MY_FILES, SYLLABI])('goes back to the list of $areaName', async (area) => {
    const page = open(area);
    await page.settle();

    expect(linksNamed(page, area.areaName)).toEqual([area.areaPath]);
    expect(linksNamed(page, 'Cancel')).toEqual([area.areaPath]);
  });

  it('names subjects by code and title', async () => {
    expect(await open().options('Subject')).toEqual([
      'WEB-101: Web Fundamentals',
      'WEB-201: Mobile Apps',
    ]);
  });

  it('offers only open school years', async () => {
    expect(await open().options('School year')).toEqual(['SY 2027-2028', 'SY 2026-2027']);
  });

  it('says that a file cannot be attached yet, without a control for it', async () => {
    const page = open();
    await page.settle();

    expect(fileNote(page)).toBe('Attaching a file is not available yet.');
    expect(page.labels()).toEqual(['Title', 'Subject', 'School year', 'Description']);
    // A select can be a button too.
    const buttons = [...page.element.querySelectorAll('button:not([role=combobox])')];
    expect(buttons).toEqual([page.submitButton]);
  });

  it.each([
    ['subjects', () => listSubjects.mockResolvedValue([]), 'There are no subjects'],
    [
      'open school years',
      () => listSchoolYears.mockResolvedValue([schoolYearWith({ status: 'closed' })]),
      'There are no open school years',
    ],
  ])('explains that there are no %s instead of showing the form', async (_what, empty, message) => {
    empty();
    const page = open();
    await page.settle();

    expect(page.element.textContent).toContain(message);
    expect(page.element.querySelector('form')).toBeNull();
  });

  it('shows what the server refused on its field', async () => {
    const subjectId = 'Choose an existing subject.';
    const schoolYearId = 'This school year is closed.';
    create.mockRejectedValue(
      apiFailure(422, {
        code: 'validation-failed',
        message: 'Some values are not valid.',
        fieldErrors: { subjectId, schoolYearId },
      }),
    );
    const page = open();
    await fillIn(page);
    await page.submit();

    expect(await page.errors('Subject')).toEqual([subjectId]);
    expect(await page.errors('School year')).toEqual([schoolYearId]);
    expect(await page.isFocused('Subject')).toBe(true);
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(await page.value('Title')).toBe(' Day section ');
  });

  it('reports other errors as a notification and keeps the form', async () => {
    const failure = apiFailure(500, { code: 'internal-error', message: 'Oops.' });
    create.mockRejectedValue(failure);
    const page = open();
    await fillIn(page);
    await page.submit();

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(TestBed.inject(Router).url).toBe('/');
    expect(await page.value('Title')).toBe(' Day section ');
  });

  it('shows one error when something could not be loaded, and tries again', async () => {
    const failure = apiFailure(500, { code: 'internal-error', message: 'It broke.' });
    listSubjects.mockRejectedValueOnce(failure);
    listSchoolYears.mockRejectedValueOnce(failure);
    const page = open();
    await page.settle();
    expect(page.element.querySelectorAll('[role=alert] p')).toHaveLength(1);
    expect(page.element.querySelector('form')).toBeNull();

    page.element.querySelector<HTMLButtonElement>('[role=alert] button')?.click();
    await page.settle();

    expect(page.element.querySelector('[role=alert]')?.textContent.trim()).toBe('');
    expect(await page.value('Title')).toBe('');
  });
});
