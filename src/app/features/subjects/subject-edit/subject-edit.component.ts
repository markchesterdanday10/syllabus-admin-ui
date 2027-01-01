import { Component, inject, input, resource } from '@angular/core';
import { handedOver } from '../../../shared/handed-over';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SubjectFormComponent } from '../subject-form/subject-form.component';
import { SubjectsService } from '../subjects.service';

@Component({
  imports: [LoadStateComponent, PageHeaderComponent, SubjectFormComponent],
  selector: 'app-subject-edit',
  templateUrl: './subject-edit.component.html',
})
export class SubjectEditComponent {
  private readonly subjects = inject(SubjectsService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly subject = resource({
    id: handedOver('subject'),
    params: () => this.id(),
    loader: ({ params: id }) => this.subjects.get(id),
  });
}
