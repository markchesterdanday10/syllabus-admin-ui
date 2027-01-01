import { Component, computed, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { Subject, Syllabus } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { DataTableComponent } from '../../../shared/data-table/data-table.component';
import { TableCellDirective } from '../../../shared/data-table/table-cell.directive';
import { DetailListDirective } from '../../../shared/detail-list/detail-list.directive';
import { handedOver } from '../../../shared/handed-over';
import { TableConfig, TableQuery } from '../../../shared/interface/table.interface';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { StatusChipComponent } from '../../../shared/status-chip/status-chip.component';
import { SyllabiService } from '../../syllabi/syllabi.service';
import { syllabusColumns } from '../../syllabi/syllabus-list/syllabus-columns';
import { SubjectsService } from '../subjects.service';

@Component({
  imports: [
    DataTableComponent,
    DetailListDirective,
    HlmButton,
    LoadStateComponent,
    PageHeaderComponent,
    RouterLink,
    StatusChipComponent,
    TableCellDirective,
  ],
  selector: 'app-subject-detail',
  templateUrl: './subject-detail.component.html',
})
export class SubjectDetailComponent {
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly subjects = inject(SubjectsService);
  private readonly syllabi = inject(SyllabiService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');
  protected readonly subject = resource({
    id: handedOver('subject'),
    params: () => this.id(),
    loader: ({ params: id }) => this.subjects.get(id),
  });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.subject.hasValue() ? this.subject.value() : undefined,
  );

  protected readonly syllabiConfig: TableConfig<Syllabus> = {
    columns: syllabusColumns('/syllabi', 'subject'),
    defaultSort: { key: 'updatedAt', direction: 'desc' },
  };
  /** A new function for each subject, which makes the table load again. */
  protected readonly loadSyllabi = computed(() => {
    const subjectId = this.id();
    return (query: TableQuery) =>
      this.syllabi.list({ ...query, filters: { ...query.filters, subjectId } });
  });

  protected async delete({ id, courseCode, title }: Subject): Promise<void> {
    const deleted = await this.confirm.open({
      title: 'Delete subject?',
      message: `${courseCode}, ${title}, will be deleted. This cannot be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
      action: () => this.subjects.delete(id),
    });
    if (deleted) {
      this.notify.success('Subject deleted.');
      await this.router.navigateByUrl('/subjects');
    }
  }
}
