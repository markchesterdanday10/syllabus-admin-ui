import { Component, computed, inject, input, resource } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { SYLLABUS_STATUS_LABELS, Syllabus } from '../../../core/models';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { SubjectsService } from '../../subjects/subjects.service';
import { SyllabiService } from '../syllabi.service';
import { canEditSyllabus } from '../syllabus-access';
import { SyllabusForm } from '../syllabus-form/syllabus-form';

@Component({
  imports: [LoadState, MatButtonModule, PageHeader, RouterLink, SyllabusForm],
  selector: 'app-syllabus-edit',
  styles: `
    p {
      max-width: 640px;
      margin: 0 0 var(--app-space-lg);
    }
  `,
  template: `
    <app-page-header heading="Edit syllabus" [backLink]="syllabusLink()" backLabel="Syllabus" />
    <app-load-state
      [loading]="loaded.isLoading()"
      [error]="loaded.error()"
      (retry)="loaded.reload()"
    />
    @if (loaded.hasValue()) {
      @let syllabus = loaded.value().syllabus;
      @if (mayEdit(syllabus)) {
        <p>
          Saving sends the syllabus back to “{{ statusAfterSaving }}” and keeps the current version
          under past versions.
        </p>
        <app-syllabus-form
          [areaPath]="areaPath()"
          [subjects]="loaded.value().subjects"
          [schoolYears]="loaded.value().schoolYears"
          [syllabus]="syllabus"
        />
      } @else {
        <p>Only the author or an administrator can edit this syllabus.</p>
        <a matButton="outlined" [routerLink]="syllabusLink()">Open the syllabus</a>
      }
    }
  `,
})
export class SyllabusEdit {
  private readonly auth = inject(AuthService);
  private readonly schoolYears = inject(SchoolYearsService);
  private readonly subjects = inject(SubjectsService);
  private readonly syllabi = inject(SyllabiService);

  /** From the route. */
  readonly areaPath = input.required<string>();
  /** From the route. */
  readonly id = input.required<string>();

  protected readonly statusAfterSaving = SYLLABUS_STATUS_LABELS['needs-review'];
  protected readonly syllabusLink = computed(() => `${this.areaPath()}/${this.id()}`);

  protected readonly loaded = resource({
    params: () => this.id(),
    loader: async ({ params: id }) => {
      const [syllabus, subjects, schoolYears] = await Promise.all([
        this.syllabi.get(id),
        this.subjects.listAll(),
        this.schoolYears.listAll(),
      ]);
      return { syllabus, subjects, schoolYears };
    },
  });

  protected mayEdit(syllabus: Syllabus): boolean {
    return canEditSyllabus(this.auth.user(), syllabus);
  }
}
