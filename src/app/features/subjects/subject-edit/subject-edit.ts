import { Component, inject, input, resource } from '@angular/core';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SubjectForm } from '../subject-form/subject-form';
import { SubjectsService } from '../subjects.service';

@Component({
  imports: [LoadState, PageHeader, SubjectForm],
  selector: 'app-subject-edit',
  template: `
    <app-page-header heading="Edit subject" backLink="/subjects" backLabel="Subjects" />
    <app-load-state
      [loading]="subject.isLoading()"
      [error]="subject.error()"
      (retry)="subject.reload()"
    />
    @if (subject.hasValue()) {
      <app-subject-form [subject]="subject.value()" />
    }
  `,
})
export class SubjectEdit {
  private readonly subjects = inject(SubjectsService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly subject = resource({
    params: () => this.id(),
    loader: ({ params: id }) => this.subjects.get(id),
  });
}
