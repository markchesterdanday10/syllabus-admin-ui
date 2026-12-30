import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { DEPARTMENT_LABELS, ROLE_LABELS, Syllabus } from '../../../core/models';
import { Avatar } from '../../../shared/avatar/avatar';
import { DataTable } from '../../../shared/data-table/data-table';
import { TableCell } from '../../../shared/data-table/table-cell';
import { TableConfig, TableQuery } from '../../../shared/data-table/table.model';
import { DetailList } from '../../../shared/detail-list/detail-list';
import { formatDate } from '../../../shared/format';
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
  template: `
    <app-page-header
      [heading]="loaded()?.name ?? 'Faculty member'"
      backLink="/faculty"
      backLabel="Faculty"
    >
      @if (isAdmin() && loaded(); as person) {
        <a hlmBtn variant="outline" [routerLink]="['/faculty', person.id, 'edit']">Edit</a>
      }
    </app-page-header>
    <app-load-state
      [loading]="person.isLoading()"
      [error]="person.error()"
      (retry)="person.reload()"
    />
    @if (loaded(); as person) {
      <div class="flex max-w-270 flex-wrap gap-x-6 gap-y-4">
        <!-- The size of the text needs the mark to win over the avatar's own. -->
        <app-avatar class="size-18 text-2xl!" [name]="person.name" />
        <dl appDetailList class="min-w-0 grow basis-60">
          <div>
            <dt>Employee ID</dt>
            <dd>{{ person.employeeId }}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{{ person.email }}</dd>
          </div>
          <div>
            <dt>Department</dt>
            <dd>{{ departmentLabels[person.department] }}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{{ roleLabels[person.role] }}</dd>
          </div>
          <div>
            <dt>Date joined</dt>
            <dd>{{ formatDate(person.createdAt) }}</dd>
          </div>
        </dl>
      </div>
      <h2 class="mt-8 mb-3 text-base font-semibold">Syllabi</h2>
      <app-data-table
        label="Syllabi"
        emptyMessage="No syllabi by this person yet."
        [config]="syllabiConfig"
        [load]="loadSyllabi()"
      >
        <ng-template appTableCell="status" let-syllabus>
          <app-status-chip [status]="syllabus.status" />
        </ng-template>
      </app-data-table>
    }
  `,
})
export class FacultyDetail {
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
