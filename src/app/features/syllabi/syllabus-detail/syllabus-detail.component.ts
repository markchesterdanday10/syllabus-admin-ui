import { Component, computed, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { DEPARTMENT_LABELS, Syllabus } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { REVIEWER_ROLES } from '../../../shared/constant/role.constant';
import { DetailListDirective } from '../../../shared/detail-list/detail-list.directive';
import { formatDateTime } from '../../../shared/format';
import { handedOver } from '../../../shared/handed-over';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { StatusChipComponent } from '../../../shared/status-chip/status-chip.component';
import { canOpenFaculty } from '../../faculty/faculty-access';
import { SyllabiService } from '../syllabi.service';
import { canEditSyllabus } from '../syllabus-access';
import { SyllabusCommentsComponent } from '../syllabus-comments/syllabus-comments.component';
import { SyllabusVersionsComponent } from '../syllabus-versions/syllabus-versions.component';
import { formatFileSize } from './file-size';
import { StatusMenuComponent } from './status-menu/status-menu.component';

@Component({
  imports: [
    DetailListDirective,
    HlmButton,
    LoadStateComponent,
    PageHeaderComponent,
    RouterLink,
    StatusChipComponent,
    StatusMenuComponent,
    SyllabusCommentsComponent,
    SyllabusVersionsComponent,
  ],
  selector: 'app-syllabus-detail',
  templateUrl: './syllabus-detail.component.html',
})
export class SyllabusDetailComponent {
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly syllabi = inject(SyllabiService);

  /** From the route, like the one below. */
  readonly id = input.required<string>();
  /** The list this page was opened from: every syllabus, or the user's own. */
  readonly areaPath = input.required<string>();

  protected readonly departmentLabels = DEPARTMENT_LABELS;
  protected readonly formatDateTime = formatDateTime;
  protected readonly formatFileSize = formatFileSize;

  protected readonly syllabus = resource({
    id: handedOver('syllabus'),
    params: () => this.id(),
    loader: ({ params: id }) => this.syllabi.get(id),
  });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.syllabus.hasValue() ? this.syllabus.value() : undefined,
  );
  protected readonly subjectName = computed(() => {
    const subject = this.loaded()?.subject;
    return subject && `${subject.courseCode}: ${subject.title}`;
  });

  protected readonly canEdit = computed(() => {
    const syllabus = this.loaded();
    return syllabus !== undefined && canEditSyllabus(this.auth.user(), syllabus);
  });
  protected readonly canOpenAuthor = computed(() => {
    const syllabus = this.loaded();
    return syllabus !== undefined && canOpenFaculty(this.auth.user(), syllabus.author);
  });
  protected readonly isReviewer = computed(() => {
    const user = this.auth.user();
    return user !== null && REVIEWER_ROLES.includes(user.role);
  });

  /** Shows what was saved, without loading it again. */
  protected show(saved: Syllabus): void {
    // Setting the value also ends a running load, which could be that of the next syllabus.
    if (saved.id === this.loaded()?.id) {
      this.syllabus.set(saved);
    }
  }

  protected async delete({ id, title }: Syllabus): Promise<void> {
    const deleted = await this.confirm.open({
      title: 'Delete syllabus?',
      message: `${title} will be deleted, along with its comments and past versions. This cannot be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
      action: () => this.syllabi.delete(id),
    });
    if (deleted) {
      this.notify.success('Syllabus deleted.');
      await this.router.navigateByUrl(this.areaPath());
    }
  }
}
