import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { SubjectsService } from '../subjects.service';
import { SubjectNewComponent } from './subject-new.component';

const UNITS_MESSAGE = 'Use a number from 0.5 to 12 in steps of 0.5.';

describe('SubjectNewComponent', () => {
  const create = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<SubjectNewComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    create.mockResolvedValue({ id: 's9' });
    TestBed.configureTestingModule({
      providers: [{ provide: SubjectsService, useValue: { create } }],
    });
    page = openFormPage(SubjectNewComponent, {}, { apiError, success });
  });

  async function fillIn(): Promise<void> {
    await page.type('Course code', ' WEB-101 ');
    await page.type('Title', ' Web Fundamentals ');
    await page.type('Credit units', '2.5');
    await page.type('Description', ' First line\nSecond line ');
  }

  it('asks for every field and focuses the first one', async () => {
    await page.submit();

    expect(await page.errors('Course code')).toEqual(['Enter the course code.']);
    expect(await page.errors('Title')).toEqual(['Enter the title.']);
    expect(await page.errors('Credit units')).toEqual(['Enter the credit units.']);
    expect(await page.errors('Description')).toEqual(['Enter a description.']);
    expect(await page.isFocused('Course code')).toBe(true);
    expect(create).not.toHaveBeenCalled();
  });

  it.each([
    ['Course code', '   ', 'Enter the course code.'],
    ['Course code', 'x'.repeat(21), 'Use at most 20 characters.'],
    ['Title', 'x'.repeat(201), 'Use at most 200 characters.'],
    ['Description', 'x'.repeat(5001), 'Use at most 5000 characters.'],
    ['Credit units', '0', UNITS_MESSAGE],
    ['Credit units', '-1', UNITS_MESSAGE],
    ['Credit units', '12.5', UNITS_MESSAGE],
    ['Credit units', '1.2', UNITS_MESSAGE],
    ['Credit units', ' ', UNITS_MESSAGE],
    ['Credit units', 'three', UNITS_MESSAGE],
  ])('checks %s (%#)', async (label, text, message) => {
    await fillIn();
    await page.type(label, text);

    await page.submit();

    expect(await page.errors(label)).toEqual([message]);
    expect(create).not.toHaveBeenCalled();
  });

  it('describes the credit units with a hint, then with the error', async () => {
    const description = () => {
      const label = [...page.element.querySelectorAll('label')].find(
        ({ textContent }) => textContent.trim() === 'Credit units',
      );
      const ids = label?.control?.getAttribute('aria-describedby') ?? '';
      return ids.split(' ').map((id) => document.getElementById(id)?.textContent.trim());
    };
    await page.settle();
    expect(description()).toEqual(['From 0.5 to 12, in steps of 0.5']);

    await page.type('Credit units', '13');
    await page.leave('Credit units');
    expect(description()).toEqual([UNITS_MESSAGE]);

    await page.type('Credit units', '3');
    expect(description()).toEqual(['From 0.5 to 12, in steps of 0.5']);
  });

  it.each([
    ['0.5', 0.5],
    ['12', 12],
  ])('accepts %s credit units', async (text, creditUnits) => {
    await fillIn();
    await page.type('Credit units', text);

    await page.submit();

    expect(create).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ creditUnits }));
  });

  it('adds the subject and opens it', async () => {
    await fillIn();
    await page.submit();

    expect(create).toHaveBeenCalledExactlyOnceWith({
      courseCode: 'WEB-101',
      title: 'Web Fundamentals',
      creditUnits: 2.5,
      description: 'First line\nSecond line',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Subject added.');
    expect(TestBed.inject(Router).url).toBe('/subjects/s9');
  });

  it('shows a course code that is already in use on its field', async () => {
    const message = 'This course code is already in use.';
    create.mockRejectedValue(
      apiFailure(409, { code: 'conflict', message, fieldErrors: { courseCode: message } }),
    );
    await fillIn();
    await page.submit();

    expect(await page.errors('Course code')).toEqual([message]);
    expect(await page.isFocused('Course code')).toBe(true);
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(await page.value('Title')).toBe(' Web Fundamentals ');
  });

  it('reports other errors as a notification', async () => {
    const failure = apiFailure(500, { code: 'internal-error', message: 'Oops.' });
    create.mockRejectedValue(failure);
    await fillIn();

    await page.submit();

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
