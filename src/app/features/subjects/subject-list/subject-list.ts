import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { Subject } from '../../../core/models';
import { DataTable } from '../../../shared/data-table/data-table';
import { TableConfig, TableQuery } from '../../../shared/data-table/table.model';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SubjectsService } from '../subjects.service';

@Component({
  imports: [DataTable, MatButtonModule, PageHeader, RouterLink],
  selector: 'app-subject-list',
  template: `
    <app-page-header heading="Subjects">
      @if (isAdmin()) {
        <a matButton="filled" routerLink="/subjects/new">Add subject</a>
      }
    </app-page-header>
    <app-data-table
      label="Subjects"
      searchLabel="Search by code or title"
      emptyMessage="No subjects yet."
      [config]="config"
      [load]="load"
      [exportName]="isAdmin() ? 'subjects' : undefined"
    />
  `,
})
export class SubjectList {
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
