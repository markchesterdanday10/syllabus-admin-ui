import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { SCHOOL_YEAR_STATUSES, SchoolYear } from '../../../core/models';
import { SCHOOL_YEAR_STATUS_LABELS } from '../../../shared/constant/school-year-status.constant';
import { DataTable } from '../../../shared/data-table/data-table';
import { TableConfig, TableQuery } from '../../../shared/interface/table.interface';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SchoolYearsService } from '../school-years.service';

@Component({
  imports: [DataTable, HlmButton, PageHeader, RouterLink],
  selector: 'app-school-year-list',
  template: `
    <app-page-header heading="School years">
      @if (isAdmin()) {
        <a hlmBtn routerLink="/school-years/new">Add school year</a>
      }
    </app-page-header>
    <app-data-table
      label="School years"
      searchLabel="Search by title"
      emptyMessage="No school years yet."
      [config]="config"
      [load]="load"
      [exportName]="isAdmin() ? 'school-years' : undefined"
    />
  `,
})
export class SchoolYearList {
  private readonly auth = inject(AuthService);
  private readonly schoolYears = inject(SchoolYearsService);

  protected readonly isAdmin = computed(() => this.auth.user()?.role === 'administrator');
  protected readonly config: TableConfig<SchoolYear> = {
    columns: [
      {
        key: 'title',
        header: 'Title',
        value: ({ title }) => title,
        sortable: true,
        // There is no page that only shows a school year.
        link: ({ id }) => (this.isAdmin() ? `/school-years/${id}/edit` : null),
      },
      {
        key: 'startDate',
        header: 'Start date',
        value: ({ startDate }) => formatCalendarDate(startDate),
        sortable: true,
      },
      { key: 'endDate', header: 'End date', value: ({ endDate }) => formatCalendarDate(endDate) },
      {
        key: 'status',
        header: 'Status',
        value: ({ status }) => SCHOOL_YEAR_STATUS_LABELS[status],
      },
    ],
    filters: [
      {
        key: 'status',
        label: 'Status',
        options: SCHOOL_YEAR_STATUSES.map((value) => ({
          value,
          label: SCHOOL_YEAR_STATUS_LABELS[value],
        })),
      },
    ],
    defaultSort: { key: 'startDate', direction: 'desc' },
  };

  protected readonly load = (query: TableQuery) => this.schoolYears.list(query);
}

// The value is read as midnight UTC, so it has to be shown in UTC to keep its day. Not Angular's
// `formatDate`, which would add 11 kB to the initial bundle.
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

/** "Aug 1, 2026". */
function formatCalendarDate(value: string): string {
  return dateFormat.format(new Date(value));
}
