import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AuthService } from '../../../core/auth/auth.service';
import { SCHOOL_YEAR_STATUSES, SchoolYear } from '../../../core/models';
import { SCHOOL_YEAR_STATUS_LABELS } from '../../../shared/constant/school-year-status.constant';
import { DataTableComponent } from '../../../shared/data-table/data-table.component';
import { TableConfig, TableQuery } from '../../../shared/interface/table.interface';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SchoolYearsService } from '../school-years.service';
import { dateFormat } from './school-year-list.constant';

@Component({
  imports: [DataTableComponent, HlmButton, PageHeaderComponent, RouterLink],
  selector: 'app-school-year-list',
  templateUrl: './school-year-list.component.html',
})
export class SchoolYearListComponent {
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

/** "Aug 1, 2026". */
function formatCalendarDate(value: string): string {
  return dateFormat.format(new Date(value));
}
