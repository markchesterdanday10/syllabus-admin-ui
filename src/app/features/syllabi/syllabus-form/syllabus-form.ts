import { Component, computed, inject, input, linkedSignal, untracked } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { SaveSyllabusRequest, SchoolYear, Subject, Syllabus } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormActions } from '../../../shared/forms/form-actions';
import { requiredText } from '../../../shared/forms/rules';
import { submitForm } from '../../../shared/forms/submit-form';
import { SyllabiService } from '../syllabi.service';

/** Adds a syllabus, or edits the one it is given. */
@Component({
  imports: [FormActions, FormField, MatFormFieldModule, MatInputModule, MatSelectModule],
  selector: 'app-syllabus-form',
  styles: `
    form {
      display: flex;
      flex-direction: column;
      gap: var(--app-space-md);
      max-width: 640px;
    }

    mat-option {
      overflow-wrap: anywhere;
    }

    .file {
      padding: var(--app-space-md);
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-extra-small);
      overflow-wrap: anywhere;
    }

    h2 {
      margin: 0 0 var(--app-space-sm);
      font: var(--mat-sys-title-small);
    }

    p {
      margin: 0;
    }
  `,
  templateUrl: './syllabus-form.html',
})
export class SyllabusForm {
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly syllabi = inject(SyllabiService);

  /** `/syllabi` or `/my-files`: where Cancel and saving lead. */
  readonly areaPath = input.required<string>();
  readonly subjects = input.required<Subject[]>();
  /** All of them. The form decides which ones can be chosen. */
  readonly schoolYears = input.required<SchoolYear[]>();
  readonly syllabus = input<Syllabus>();

  /** A syllabus may keep its school year after that has closed. */
  protected readonly offeredSchoolYears = computed(() => {
    const currentId = this.syllabus()?.schoolYear.id;
    return this.schoolYears().filter(({ id, status }) => status === 'open' || id === currentId);
  });

  protected readonly cancelLink = computed(() => {
    const syllabus = this.syllabus();
    return syllabus ? `${this.areaPath()}/${syllabus.id}` : this.areaPath();
  });

  private readonly syllabusId = computed(() => this.syllabus()?.id);
  /** Starts over for another syllabus only, so a fresh copy of the same one keeps what was typed. */
  private readonly model = linkedSignal({
    source: this.syllabusId,
    computation: () => toFormValue(untracked(this.syllabus)),
  });
  protected readonly form = form(
    this.model,
    (path) => {
      requiredText(path.title, 'Enter the title.', 200);
      required(path.subjectId, { message: 'Choose a subject.' });
      required(path.schoolYearId, { message: 'Choose a school year.' });
      requiredText(path.description, 'Enter a description.', 5000);
    },
    { name: 'syllabus' },
  );

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      async () => {
        const { title, description, subjectId, schoolYearId } = this.model();
        const request = {
          title: title.trim(),
          description: description.trim(),
          subjectId,
          schoolYearId,
        };
        const syllabus = this.syllabus();
        const { id } = syllabus
          ? await this.syllabi.update(syllabus.id, request)
          : await this.syllabi.create(request);
        this.notify.success(syllabus ? 'Syllabus saved.' : 'Syllabus added.');
        await this.router.navigate([this.areaPath(), id]);
      },
      (error) => this.notify.apiError(error),
    );
  }
}

function toFormValue(syllabus: Syllabus | undefined): SaveSyllabusRequest {
  return {
    title: syllabus?.title ?? '',
    description: syllabus?.description ?? '',
    subjectId: syllabus?.subject.id ?? '',
    schoolYearId: syllabus?.schoolYear.id ?? '',
  };
}
