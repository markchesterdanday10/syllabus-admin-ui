import { Component, computed, inject, input, linkedSignal, untracked } from '@angular/core';
import { FormField, SchemaPath, form, required, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
import { Subject } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormActionsComponent } from '../../../shared/forms/form-actions/form-actions.component';
import { requiredText } from '../../../shared/forms/rules';
import { submitForm } from '../../../shared/forms/submit-form';
import { SubjectsService } from '../subjects.service';

/** Adds a subject, or edits the one it is given. */
@Component({
  imports: [FormActionsComponent, FormField, HlmFieldImports, HlmInput, HlmTextarea],
  selector: 'app-subject-form',
  templateUrl: './subject-form.component.html',
})
export class SubjectFormComponent {
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly subjects = inject(SubjectsService);

  readonly subject = input<Subject>();

  protected readonly cancelLink = computed(() => {
    const subject = this.subject();
    return subject ? `/subjects/${subject.id}` : '/subjects';
  });

  private readonly subjectId = computed(() => this.subject()?.id);
  /** Starts over for another subject only, so a fresh copy of the same one keeps what was typed. */
  private readonly model = linkedSignal({
    source: this.subjectId,
    computation: () => toFormValue(untracked(this.subject)),
  });
  protected readonly form = form(
    this.model,
    (path) => {
      requiredText(path.courseCode, 'Enter the course code.', 20);
      requiredText(path.title, 'Enter the title.', 200);
      creditUnits(path.creditUnits);
      requiredText(path.description, 'Enter a description.', 5000);
    },
    { name: 'subject' },
  );
  /** The hint makes room for the error. */
  protected readonly showsUnitsError = computed(() => {
    const field = this.form.creditUnits();
    return field.touched() && field.invalid();
  });

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      async () => {
        const { courseCode, title, creditUnits, description } = this.model();
        const request = {
          courseCode: courseCode.trim(),
          title: title.trim(),
          creditUnits: Number(creditUnits),
          description: description.trim(),
        };
        const subject = this.subject();
        const { id } = subject
          ? await this.subjects.update(subject.id, request)
          : await this.subjects.create(request);
        this.notify.success(subject ? 'Subject saved.' : 'Subject added.');
        await this.router.navigate(['/subjects', id]);
      },
      (error) => this.notify.apiError(error),
    );
  }
}

/** Credit units stay text while editing, so an empty field is not mistaken for 0. */
function toFormValue(subject: Subject | undefined) {
  return {
    courseCode: subject?.courseCode ?? '',
    title: subject?.title ?? '',
    creditUnits: subject ? String(subject.creditUnits) : '',
    description: subject?.description ?? '',
  };
}

function creditUnits(path: SchemaPath<string>): void {
  required(path, { message: 'Enter the credit units.' });
  validate(path, ({ value }) => {
    const units = Number(value());
    return value() === '' || (units >= 0.5 && units <= 12 && Number.isInteger(units * 2))
      ? undefined
      : { kind: 'creditUnits', message: 'Use a number from 0.5 to 12 in steps of 0.5.' };
  });
}
