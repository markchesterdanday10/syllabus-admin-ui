import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { DEPARTMENT_LABELS, ROLE_LABELS, Syllabus } from '../../../core/models';
import { Avatar } from '../../../shared/avatar/avatar';
import { DataTable } from '../../../shared/data-table/data-table';
import { TableCell } from '../../../shared/data-table/table-cell';
import { DetailList } from '../../../shared/detail-list/detail-list';
import { formatDate } from '../../../shared/format';
import { TableConfig, TableQuery } from '../../../shared/interface/table.interface';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { StatusChip } from '../../../shared/status-chip/status-chip';
import { syllabusColumns } from '../../syllabi/syllabus-list/syllabus-columns';
import { FacultyService } from '../faculty.service';

@Component({
  imports: [
    Avatar,
    DataTable,
    DetailList,
    HlmButton,
    LoadState,
    PageHeader,
    RouterLink,
    StatusChip,
    TableCell,
  ],
  selector: 'app-faculty-detail',
  templateUrl: './faculty-detail.component.html',
})
export class FacultyDetailComponent {
  private readonly auth = inject(AuthService);
  private readonly faculty = inject(FacultyService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly departmentLabels = DEPARTMENT_LABELS;
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly formatDate = formatDate;

  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');
  protected readonly person = resource({
    params: () => this.id(),
    loader: ({ params: id }) => this.faculty.get(id),
  });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.person.hasValue() ? this.person.value() : undefined,
  );

  protected readonly syllabiConfig: TableConfig<Syllabus> = {
    columns: syllabusColumns('/syllabi', 'author'),
    defaultSort: { key: 'updatedAt', direction: 'desc' },
  };
  /** A new function for each person, which makes the table load again. */
  protected readonly loadSyllabi = computed(() => {
    const id = this.id();
    return (query: TableQuery) => this.faculty.listSyllabi(id, query);
  });
}
