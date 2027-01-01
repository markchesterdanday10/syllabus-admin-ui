import { Component, computed, inject, input, linkedSignal, untracked } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
import { SaveSyllabusRequest, SchoolYear, Subject, Syllabus } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormActionsComponent } from '../../../shared/forms/form-actions/form-actions.component';
import { requiredText } from '../../../shared/forms/rules';
import { submitForm } from '../../../shared/forms/submit-form';
import { SelectOption } from '../../../shared/interface/select-option.interface';
import { SelectFieldComponent } from '../../../shared/select-field/select-field.component';
import { SyllabiService } from '../syllabi.service';

/** Adds a syllabus, or edits the one it is given. */
@Component({
  host: { class: 'block' },
  imports: [
    FormActionsComponent,
    FormField,
    HlmFieldImports,
    HlmInput,
    HlmTextarea,
    SelectFieldComponent,
  ],
  selector: 'app-syllabus-form',
  templateUrl: './syllabus-form.component.html',
})
export class SyllabusFormComponent {
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly syllabi = inject(SyllabiService);

  /** `/syllabi` or `/my-files`: where Cancel and saving lead. */
  readonly areaPath = input.required<string>();
  readonly subjects = input.required<Subject[]>();
  /** All of them. The form decides which ones can be chosen. */
  readonly schoolYears = input.required<SchoolYear[]>();
  readonly syllabus = input<Syllabus>();

  protected readonly subjectOptions = computed(() =>
    this.subjects().map(({ id, courseCode, title }): SelectOption => ({
      value: id,
      label: `${courseCode}: ${title}`,
    })),
  );
  /** A syllabus may keep its school year after that has closed. */
  protected readonly schoolYearOptions = computed(() => {
    const currentId = this.syllabus()?.schoolYear.id;
    return this.schoolYears()
      .filter(({ id, status }) => status === 'open' || id === currentId)
      .map(({ id, title, status }): SelectOption => ({
        value: id,
        label: status === 'closed' ? `${title} (closed)` : title,
      }));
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
