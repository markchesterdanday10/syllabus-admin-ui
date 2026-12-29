import { Component, computed, inject, input, resource } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { DEPARTMENT_LABELS, ROLE_LABELS, Syllabus } from '../../../core/models';
import { Avatar } from '../../../shared/avatar/avatar';
import { DataTable } from '../../../shared/data-table/data-table';
import { TableCell } from '../../../shared/data-table/table-cell';
import { TableConfig, TableQuery } from '../../../shared/data-table/table.model';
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
    LoadState,
    MatButtonModule,
    PageHeader,
    RouterLink,
    StatusChip,
    TableCell,
  ],
  selector: 'app-faculty-detail',
  styles: `
    .person {
      display: flex;
      flex-wrap: wrap;
      gap: var(--app-space-md) var(--app-space-lg);
      max-width: 1080px;
    }

    app-avatar {
      width: 72px;
      height: 72px;
      font: var(--mat-sys-headline-small);
    }

    dl {
      display: grid;
      flex: 1 1 240px;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
      gap: var(--app-space-md) var(--app-space-lg);
      min-width: 0;
      margin: 0;
    }

    dt {
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-large);
    }

    dd {
      margin: 0;
      font: var(--mat-sys-body-large);
      overflow-wrap: anywhere;
    }

    h2 {
      margin: var(--app-space-lg) 0 var(--app-space-md);
      font: var(--mat-sys-title-large);
    }
  `,
  template: `
    <app-page-header
      [heading]="loaded()?.name ?? 'Faculty member'"
      backLink="/faculty"
      backLabel="Faculty"
    >
      @if (isAdmin() && loaded(); as person) {
        <a matButton="outlined" [routerLink]="['/faculty', person.id, 'edit']">Edit</a>
      }
    </app-page-header>
    <app-load-state
      [loading]="person.isLoading()"
      [error]="person.error()"
      (retry)="person.reload()"
    />
    @if (loaded(); as person) {
      <div class="person">
        <app-avatar [name]="person.name" />
        <dl>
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
      <h2>Syllabi</h2>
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
