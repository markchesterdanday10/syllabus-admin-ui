import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { SYLLABUS_STATUS_LABELS, Syllabus } from '../../../core/models';
import { handedOver } from '../../../shared/handed-over';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { SubjectsService } from '../../subjects/subjects.service';
import { SyllabiService } from '../syllabi.service';
import { canEditSyllabus } from '../syllabus-access';
import { SyllabusFormComponent } from '../syllabus-form/syllabus-form.component';

@Component({
  imports: [HlmButton, LoadStateComponent, PageHeaderComponent, RouterLink, SyllabusFormComponent],
  selector: 'app-syllabus-edit',
  templateUrl: './syllabus-edit.component.html',
})
export class SyllabusEditComponent {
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
    id: handedOver('syllabus-edit'),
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
