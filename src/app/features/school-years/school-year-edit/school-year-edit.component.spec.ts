import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SchoolYear } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormPage, apiFailure } from '../../../shared/forms/testing';
import { openDialog, press, textOf } from '../../../shared/testing';
import { SchoolYearFormComponent } from '../school-year-form/school-year-form.component';
import { SchoolYearsService } from '../school-years.service';
import { schoolYearWith } from '../testing';
import { SchoolYearEditComponent } from './school-year-edit.component';

describe('SchoolYearEditComponent', () => {
  const get = vi.fn<(id: string) => Promise<SchoolYear>>();
  const update = vi.fn();
  const deleteSchoolYear = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let fixture: ComponentFixture<SchoolYearEditComponent>;
  let page: FormPage<SchoolYearEditComponent>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('../../../shared/confirm-dialog/confirm-dialog.component'), 30_000);

  beforeEach(() => {
    vi.resetAllMocks();
    get.mockImplementation((id) => Promise.resolve(schoolYearWith({ id })));
    update.mockResolvedValue({});
    deleteSchoolYear.mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: NotifyService, useValue: { apiError, success } },
        {
          provide: SchoolYearsService,
          useValue: { get, update, delete: deleteSchoolYear },
        },
      ],
    });
    fixture = TestBed.createComponent(SchoolYearEditComponent);
    fixture.componentRef.setInput('id', 'y1');
    page = new FormPage(fixture);
  });

  async function confirmDelete(): Promise<void> {
    await page.settle();
    press(page.element, 'Delete');
    const dialog = await vi.waitFor(openDialog);
    expect(textOf(dialog)).toContain('SY 2026-2027 will be deleted.');
    expect(deleteSchoolYear).not.toHaveBeenCalled();
    press(dialog, 'Delete');
  }

  it('starts with the saved values', async () => {
    expect(await page.value('Start date')).toBe('2026-08-01');
    expect(await page.value('End date')).toBe('2027-05-31');
    expect(await page.value('Status')).toBe('Closed');
  });

  it('saves the changes and returns to the list', async () => {
    await page.type('End date', '2027-06-04');
    await page.choose('Status', 'Open');
    await page.submit();

    expect(update).toHaveBeenCalledExactlyOnceWith('y1', {
      startDate: '2026-08-01',
      endDate: '2027-06-04',
      status: 'open',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('School year saved.');
    expect(TestBed.inject(Router).url).toBe('/school-years');
  });

  it('asks for the whole date when a part of it was cleared', async () => {
    await page.settle();
    const label = [...page.element.querySelectorAll('label')].find(
      ({ textContent }) => textContent.trim() === 'Start date',
    );
    const input = label?.control ?? expect.fail('no start date');
    // Browsers report a half-filled date this way. The test environment knows no such dates.
    Object.defineProperty(input, 'validity', { value: { badInput: true } });
    await page.type('Start date', '');
    await page.submit();

    expect(await page.errors('Start date')).toEqual(['Enter the whole date.']);
    expect(await page.isFocused('Start date')).toBe(true);
    expect(update).not.toHaveBeenCalled();
  });

  it('deletes after confirming and returns to the list', async () => {
    await confirmDelete();

    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/school-years'));
    expect(deleteSchoolYear).toHaveBeenCalledExactlyOnceWith('y1');
    expect(success).toHaveBeenCalledExactlyOnceWith('School year deleted.');
  });

  it('stays on the page with the reason when the school year is still used', async () => {
    const refusal = apiFailure(409, {
      code: 'conflict',
      message: 'This school year is still used by a syllabus.',
    });
    deleteSchoolYear.mockRejectedValue(refusal);
    await confirmDelete();

    await vi.waitFor(() => expect(apiError).toHaveBeenCalledExactlyOnceWith(refusal));
    expect(success).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('shows only the message when the school year does not exist', async () => {
    get.mockRejectedValue(
      apiFailure(404, { code: 'not-found', message: 'School year not found.' }),
    );
    await page.settle();

    expect(page.element.querySelector('[role=alert]')?.textContent.trim()).toBe(
      'School year not found.',
    );
    expect(page.element.querySelector('form')).toBeNull();
    expect(page.element.querySelectorAll('button')).toHaveLength(0);
  });

  it('starts over when the address changes to another school year', async () => {
    await page.type('End date', '2027-06-04');

    fixture.componentRef.setInput('id', 'y2');

    expect(await page.value('End date')).toBe('2027-05-31');
  });
});

describe('SchoolYearFormComponent', () => {
  it('keeps the edits when the same school year arrives again', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: NotifyService, useValue: {} },
        { provide: SchoolYearsService, useValue: {} },
      ],
    });
    const fixture = TestBed.createComponent(SchoolYearFormComponent);
    fixture.componentRef.setInput('schoolYear', schoolYearWith());
    const form = new FormPage(fixture);
    await form.type('End date', '2027-06-04');

    fixture.componentRef.setInput('schoolYear', schoolYearWith());

    expect(await form.value('End date')).toBe('2027-06-04');
  });
});
