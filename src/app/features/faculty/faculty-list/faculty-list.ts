import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { DEPARTMENT_LABELS, DEPARTMENTS, ROLE_LABELS, ROLES, User } from '../../../core/models';
import { DataTable } from '../../../shared/data-table/data-table';
import { TableCell } from '../../../shared/data-table/table-cell';
import { formatDate } from '../../../shared/format';
import {
  TableColumn,
  TableConfig,
  TableFilter,
  TableQuery,
} from '../../../shared/interface/table.interface';
import { PageHeader } from '../../../shared/page-header/page-header';
import { FacultyService } from '../faculty.service';

const COLUMNS: TableColumn<User>[] = [
  {
    key: 'name',
    header: 'Name',
    value: ({ name }) => name,
    sortable: true,
    link: ({ id }) => `/faculty/${id}`,
  },
  {
    key: 'employeeId',
    header: 'Employee ID',
    value: ({ employeeId }) => employeeId,
    sortable: true,
  },
  { key: 'email', header: 'Email', value: ({ email }) => email },
  {
    key: 'department',
    header: 'Department',
    value: ({ department }) => DEPARTMENT_LABELS[department],
    sortable: true,
  },
  { key: 'role', header: 'Role', value: ({ role }) => ROLE_LABELS[role], sortable: true },
  {
    key: 'createdAt',
    header: 'Date joined',
    value: ({ createdAt }) => formatDate(createdAt),
    sortable: true,
  },
];

const DEPARTMENT_FILTER: TableFilter = {
  key: 'department',
  label: 'Department',
  options: DEPARTMENTS.map((value) => ({ value, label: DEPARTMENT_LABELS[value] })),
};
const ROLE_FILTER: TableFilter = {
  key: 'role',
  label: 'Role',
  options: ROLES.map((value) => ({ value, label: ROLE_LABELS[value] })),
};

@Component({
  imports: [DataTable, PageHeader, TableCell],
  selector: 'app-faculty-list',
  template: `
    <app-page-header heading="Faculty" />
    <app-data-table
      label="Faculty"
      searchLabel="Search by name, email or ID"
      emptyMessage="No faculty yet."
      [config]="config()"
      [load]="load"
      [exportName]="isAdmin() ? 'faculty' : undefined"
    >
      <ng-template appTableCell="email" let-person>
        <!-- The table would break every address in two to keep the column narrow. -->
        <span class="block w-max max-w-60">{{ person.email }}</span>
      </ng-template>
    </app-data-table>
  `,
})
export class FacultyList {
  private readonly auth = inject(AuthService);
  private readonly faculty = inject(FacultyService);

  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');
  protected readonly config = computed<TableConfig<User>>(() => ({
    columns: COLUMNS,
    // Area chairs only get their own department.
    filters: this.isAdmin() ? [DEPARTMENT_FILTER, ROLE_FILTER] : [ROLE_FILTER],
    defaultSort: { key: 'name', direction: 'asc' },
  }));

  protected readonly load = (query: TableQuery) => this.faculty.list(query);
}
