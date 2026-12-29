import { Component, inject, input, resource } from '@angular/core';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { SubjectsService } from '../../subjects/subjects.service';
import { SyllabusForm } from '../syllabus-form/syllabus-form';

@Component({
  imports: [LoadState, PageHeader, SyllabusForm],
  selector: 'app-syllabus-new',
  template: `
    <app-page-header heading="Add syllabus" [backLink]="areaPath()" [backLabel]="areaName()" />
    <app-load-state
      [loading]="options.isLoading()"
      [error]="options.error()"
      (retry)="options.reload()"
    />
    @if (options.hasValue()) {
      <app-syllabus-form
        [areaPath]="areaPath()"
        [subjects]="options.value().subjects"
        [schoolYears]="options.value().schoolYears"
      />
    }
  `,
})
export class SyllabusNew {
  private readonly schoolYears = inject(SchoolYearsService);
  private readonly subjects = inject(SubjectsService);

  /** From the route. */
  readonly areaPath = input.required<string>();
  /** From the route. */
  readonly areaName = input.required<string>();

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
