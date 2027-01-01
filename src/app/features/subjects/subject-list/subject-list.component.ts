import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { Subject } from '../../../core/models';
import { DataTableComponent } from '../../../shared/data-table/data-table.component';
import { TableConfig, TableQuery } from '../../../shared/interface/table.interface';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SubjectsService } from '../subjects.service';

@Component({
  imports: [DataTableComponent, HlmButton, PageHeaderComponent, RouterLink],
  selector: 'app-subject-list',
  templateUrl: './subject-list.component.html',
})
export class SubjectListComponent {
  private readonly auth = inject(AuthService);
  private readonly subjects = inject(SubjectsService);

  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');
  protected readonly config: TableConfig<Subject> = {
    columns: [
      {
        key: 'courseCode',
        header: 'Course code',
        value: ({ courseCode }) => courseCode,
        sortable: true,
        link: ({ id }) => `/subjects/${id}`,
      },
      { key: 'title', header: 'Title', value: ({ title }) => title, sortable: true },
      {
        key: 'creditUnits',
        header: 'Credit units',
        value: ({ creditUnits }) => String(creditUnits),
        sortable: true,
        align: 'end',
      },
    ],
    defaultSort: { key: 'courseCode', direction: 'asc' },
  };

  protected readonly load = (query: TableQuery) => this.subjects.list(query);
}
