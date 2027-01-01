import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { DEPARTMENT_LABELS, ROLE_LABELS, Syllabus } from '../../../core/models';
import { AvatarComponent } from '../../../shared/avatar/avatar.component';
import { DataTableComponent } from '../../../shared/data-table/data-table.component';
import { TableCellDirective } from '../../../shared/data-table/table-cell.directive';
import { DetailListDirective } from '../../../shared/detail-list/detail-list.directive';
import { formatDate } from '../../../shared/format';
import { handedOver } from '../../../shared/handed-over';
import { TableConfig, TableQuery } from '../../../shared/interface/table.interface';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { StatusChipComponent } from '../../../shared/status-chip/status-chip.component';
import { syllabusColumns } from '../../syllabi/syllabus-list/syllabus-columns';
import { FacultyService } from '../faculty.service';

@Component({
  imports: [
    AvatarComponent,
    DataTableComponent,
    DetailListDirective,
    HlmButton,
    LoadStateComponent,
    PageHeaderComponent,
    RouterLink,
    StatusChipComponent,
    TableCellDirective,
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
    id: handedOver('faculty'),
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
