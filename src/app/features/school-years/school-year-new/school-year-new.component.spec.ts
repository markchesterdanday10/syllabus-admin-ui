import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { SchoolYearsService } from '../school-years.service';
import { SchoolYearNewComponent } from './school-year-new.component';

const TAKEN = 'SY 2026-2027 already exists.';

describe('SchoolYearNewComponent', () => {
  const create = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<SchoolYearNewComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    create.mockResolvedValue({ id: 'y9' });
    TestBed.configureTestingModule({
      providers: [{ provide: SchoolYearsService, useValue: { create } }],
    });
    page = openFormPage(SchoolYearNewComponent, {}, { apiError, success });
  });

  async function fillIn(startDate = '2026-08-01', endDate = '2027-05-31'): Promise<void> {
    await page.type('Start date', startDate);
    await page.type('End date', endDate);
  }

  const titleText = () => page.element.querySelector('p[aria-live]')?.textContent.trim();

  it('asks for both dates and focuses the first one', async () => {
    await page.submit();

    expect(await page.errors('Start date')).toEqual(['Enter the start date.']);
    expect(await page.errors('End date')).toEqual(['Enter the end date.']);
    expect(await page.isFocused('Start date')).toBe(true);
    expect(create).not.toHaveBeenCalled();
  });

  it.each([
    ['the same day', '2026-08-01', '2026-08-01'],
    ['an earlier day', '2026-08-01', '2026-07-31'],
  ])('does not accept %s as the end', async (_name, startDate, endDate) => {
    await fillIn(startDate, endDate);
    await page.submit();

    expect(await page.errors('End date')).toEqual(['Choose an end date after the start date.']);
    expect(create).not.toHaveBeenCalled();
  });

  it('does not accept a year that is not finished', async () => {
    await fillIn('0026-08-01');
    await page.submit();

    expect(await page.errors('Start date')).toEqual(['Enter the year with four digits.']);
    expect(create).not.toHaveBeenCalled();
  });

  it('shows the title the dates will give', async () => {
    await page.type('Start date', '2026-08-01');
    expect(titleText()).toBe('The title is made from the dates.');

    await page.type('End date', '2027-05-31');
    expect(titleText()).toBe('Title: SY 2026-2027');

    await page.type('End date', '2025-05-31');
    expect(titleText()).toBe('The title is made from the dates.');
  });

  it('adds an open school year and returns to the list', async () => {
    await fillIn();
    await page.submit();

    expect(create).toHaveBeenCalledExactlyOnceWith({
      startDate: '2026-08-01',
      endDate: '2027-05-31',
      status: 'open',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('School year added.');
    expect(TestBed.inject(Router).url).toBe('/school-years');
  });

  it.each([
    ['Start date', '2025-08-01'],
    ['End date', '2028-05-31'],
  ])('shows a title that already exists until the %s changes', async (label, date) => {
    create.mockRejectedValueOnce(
      apiFailure(409, { code: 'conflict', message: TAKEN, fieldErrors: { startDate: TAKEN } }),
    );
    await fillIn();
    await page.submit();

    expect(await page.errors('Start date')).toEqual([TAKEN]);
    expect(await page.isFocused('Start date')).toBe(true);
    expect(success).not.toHaveBeenCalled();
    expect(apiError).not.toHaveBeenCalled();

    await page.type(label, date);
    expect(await page.errors('Start date')).toEqual([]);

    await page.submit();
    expect(create).toHaveBeenCalledTimes(2);
    expect(TestBed.inject(Router).url).toBe('/school-years');
  });

  it('shows other server errors on their fields', async () => {
    const message = 'The end date must be after the start date.';
    create.mockRejectedValue(
      apiFailure(422, {
        code: 'validation-failed',
        message: 'Some values are not valid.',
        fieldErrors: { endDate: message },
      }),
    );
    await fillIn();
    await page.submit();

    expect(await page.errors('End date')).toEqual([message]);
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
