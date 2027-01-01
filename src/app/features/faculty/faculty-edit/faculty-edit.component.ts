import { Component, inject, input, resource } from '@angular/core';
import { DetailListDirective } from '../../../shared/detail-list/detail-list.directive';
import { handedOver } from '../../../shared/handed-over';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { FacultyService } from '../faculty.service';
import { FacultyFormComponent } from './faculty-form/faculty-form.component';

@Component({
  imports: [DetailListDirective, FacultyFormComponent, LoadStateComponent, PageHeaderComponent],
  selector: 'app-faculty-edit',
  templateUrl: './faculty-edit.component.html',
})
export class FacultyEditComponent {
  private readonly faculty = inject(FacultyService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly person = resource({
    id: handedOver('faculty'),
    params: () => this.id(),
    loader: ({ params: id }) => this.faculty.get(id),
  });
}
