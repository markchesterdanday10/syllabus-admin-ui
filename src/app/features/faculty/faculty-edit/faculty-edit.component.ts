import { Component, inject, input, resource } from '@angular/core';
import { DetailList } from '../../../shared/detail-list/detail-list';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { FacultyService } from '../faculty.service';
import { FacultyFormComponent } from './faculty-form/faculty-form.component';

@Component({
  imports: [DetailList, FacultyFormComponent, LoadState, PageHeader],
  selector: 'app-faculty-edit',
  templateUrl: './faculty-edit.component.html',
})
export class FacultyEditComponent {
  private readonly faculty = inject(FacultyService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly person = resource({
    params: () => this.id(),
    loader: ({ params: id }) => this.faculty.get(id),
  });
}
