import { Component, inject, input, resource } from '@angular/core';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { SubjectsService } from '../../subjects/subjects.service';
import { SyllabusFormComponent } from '../syllabus-form/syllabus-form.component';

@Component({
  imports: [LoadState, PageHeader, SyllabusFormComponent],
  selector: 'app-syllabus-new',
  templateUrl: './syllabus-new.component.html',
})
export class SyllabusNewComponent {
  private readonly schoolYears = inject(SchoolYearsService);
  private readonly subjects = inject(SubjectsService);

  /** From the route. */
  readonly areaPath = input.required<string>();

  protected readonly options = resource({
    loader: async () => {
      const [subjects, schoolYears] = await Promise.all([
        this.subjects.listAll(),
        this.schoolYears.listAll(),
      ]);
      return { subjects, schoolYears };
    },
  });
}
