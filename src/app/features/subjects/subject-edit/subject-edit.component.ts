import { Component, inject, input, resource } from '@angular/core';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SubjectFormComponent } from '../subject-form/subject-form.component';
import { SubjectsService } from '../subjects.service';

@Component({
  imports: [LoadState, PageHeader, SubjectFormComponent],
  selector: 'app-subject-edit',
  templateUrl: './subject-edit.component.html',
})
export class SubjectEditComponent {
  private readonly subjects = inject(SubjectsService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly subject = resource({
    params: () => this.id(),
    loader: ({ params: id }) => this.subjects.get(id),
  });
}
