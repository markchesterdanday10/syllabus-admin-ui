import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { User } from '../../../core/models';
import { DataTableComponent } from '../../../shared/data-table/data-table.component';
import { TableCellDirective } from '../../../shared/data-table/table-cell.directive';
import { TableConfig, TableQuery } from '../../../shared/interface/table.interface';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { FacultyService } from '../faculty.service';
import { COLUMNS, DEPARTMENT_FILTER, ROLE_FILTER } from './faculty-list.constant';

@Component({
  imports: [DataTableComponent, PageHeaderComponent, TableCellDirective],
  selector: 'app-faculty-list',
  templateUrl: './faculty-list.component.html',
})
export class FacultyListComponent {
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
