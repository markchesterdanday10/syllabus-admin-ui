import { Component, inject, input, resource } from '@angular/core';
import { handedOver } from '../../../shared/handed-over';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { SubjectsService } from '../../subjects/subjects.service';
import { SyllabusFormComponent } from '../syllabus-form/syllabus-form.component';

@Component({
  imports: [LoadStateComponent, PageHeaderComponent, SyllabusFormComponent],
  selector: 'app-syllabus-new',
  templateUrl: './syllabus-new.component.html',
})
export class SyllabusNewComponent {
  private readonly schoolYears = inject(SchoolYearsService);
  private readonly subjects = inject(SubjectsService);

  /** From the route. */
  readonly areaPath = input.required<string>();

  protected readonly options = resource({
    id: handedOver('syllabus-options'),
    loader: async () => {
      const [subjects, schoolYears] = await Promise.all([
        this.subjects.listAll(),
        this.schoolYears.listAll(),
      ]);
      return { subjects, schoolYears };
    },
  });
}
