import { Component, computed, inject, input, linkedSignal, untracked } from '@angular/core';
import { FormField, SchemaPath, form, required, validate } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { toApiError } from '../../../core/http/api-error';
import { SCHOOL_YEAR_STATUSES, SaveSchoolYearRequest, SchoolYear } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormActions } from '../../../shared/forms/form-actions';
import { submitForm } from '../../../shared/forms/submit-form';
import { SCHOOL_YEAR_STATUS_LABELS } from '../school-year-status';
import { SchoolYearsService } from '../school-years.service';

/** Adds a school year, or edits the one it is given. */
@Component({
  imports: [FormActions, FormField, MatFormFieldModule, MatInputModule, MatSelectModule],
  selector: 'app-school-year-form',
  styles: `
    form {
      display: flex;
      flex-direction: column;
      gap: var(--app-space-md);
      max-width: 640px;
    }

    p {
      margin: 0;
    }

    /* Material hides the button that opens the calendar. */
    input::-webkit-calendar-picker-indicator {
      display: block;
    }
  `,
  templateUrl: './school-year-form.html',
})
export class SchoolYearForm {
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly schoolYears = inject(SchoolYearsService);

  readonly schoolYear = input<SchoolYear>();

  protected readonly statuses = SCHOOL_YEAR_STATUSES;
  protected readonly statusLabels = SCHOOL_YEAR_STATUS_LABELS;
  /** Signal forms reports a half-filled date without a message. */
  protected readonly incompleteDate = 'Enter the whole date.';

  private readonly schoolYearId = computed(() => this.schoolYear()?.id);
  /** Starts over for another school year only, so a fresh copy of the same one keeps the edits. */
  private readonly model = linkedSignal({
    source: this.schoolYearId,
    computation: () => toFormValue(untracked(this.schoolYear)),
  });

  private readonly dates = computed(() => `${this.model().startDate} ${this.model().endDate}`);
  /**
   * Why the server refused the title. Not left to `submitForm`, which would keep the message on the
   * start date and block saving even after the end date was changed.
   */
  private readonly titleError = linkedSignal<string, string | null>({
    source: this.dates,
    computation: () => null,
  });

  protected readonly form = form(
    this.model,
    (path) => {
      calendarDate(path.startDate, 'Enter the start date.');
      validate(path.startDate, () => {
        const message = this.titleError();
        return message === null ? undefined : { kind: 'title', message };
      });
      calendarDate(path.endDate, 'Enter the end date.');
      // Plain comparison works because both are YYYY-MM-DD.
      validate(path.endDate, ({ value, valueOf }) =>
        value() !== '' && value() <= valueOf(path.startDate)
          ? { kind: 'order', message: 'Choose an end date after the start date.' }
          : undefined,
      );
    },
    { name: 'school-year' },
  );

  /** The server makes the title the same way. */
  protected readonly title = computed(() => {
    if (this.form.startDate().invalid() || this.form.endDate().invalid()) {
      return null;
    }
    const { startDate, endDate } = this.model();
    return `SY ${startDate.slice(0, 4)}-${endDate.slice(0, 4)}`;
  });

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      () => this.save(),
      (error) => this.notify.apiError(error),
    );
  }

  private async save(): Promise<void> {
    const schoolYear = this.schoolYear();
    try {
      await (schoolYear
        ? this.schoolYears.update(schoolYear.id, this.model())
        : this.schoolYears.create(this.model()));
    } catch (error) {
      const message = toApiError(error).fieldErrors?.['startDate'];
      if (message === undefined) {
        throw error;
      }
      this.titleError.set(message);
      return;
    }
    this.notify.success(schoolYear ? 'School year saved.' : 'School year added.');
    await this.router.navigateByUrl('/school-years');
  }
}

function toFormValue(schoolYear: SchoolYear | undefined): SaveSchoolYearRequest {
  return {
    startDate: schoolYear?.startDate ?? '',
    endDate: schoolYear?.endDate ?? '',
    status: schoolYear?.status ?? 'open',
  };
}

function calendarDate(path: SchemaPath<string>, message: string): void {
  required(path, { message });
  // Date fields accept years such as 0026 and 20266, which are typing mistakes here.
  validate(path, ({ value }) =>
    value() === '' || /^[1-9]\d{3}-\d{2}-\d{2}$/.test(value())
      ? undefined
      : { kind: 'year', message: 'Enter the year with four digits.' },
  );
}
