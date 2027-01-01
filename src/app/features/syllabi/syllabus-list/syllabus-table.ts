import { Component, computed, inject, input, resource } from '@angular/core';
import {
  Page,
  SchoolYear,
  Subject,
  Syllabus,
  SYLLABUS_STATUS_LABELS,
  SYLLABUS_STATUSES,
} from '../../../core/models';
import { DataTable } from '../../../shared/data-table/data-table';
import { TableCell } from '../../../shared/data-table/table-cell';
import { TableConfig, TableFilter, TableQuery } from '../../../shared/interface/table.interface';
import { LoadState } from '../../../shared/load-state/load-state';
import { StatusChip } from '../../../shared/status-chip/status-chip';
import { SchoolYearsService } from '../../school-years/school-years.service';
import { SubjectsService } from '../../subjects/subjects.service';
import { syllabusColumns } from './syllabus-columns';

/** The table of `/syllabi` and `/my-files`. */
@Component({
  imports: [DataTable, LoadState, StatusChip, TableCell],
  selector: 'app-syllabus-table',
  template: `
    <app-load-state
      [loading]="options.isLoading()"
      [error]="options.error()"
      (retry)="options.reload()"
    />
    <!-- The table ignores a filter in the address that is not among the options yet. -->
    @if (config(); as config) {
      <app-data-table
        searchLabel="Search syllabi"
        [label]="label()"
        [emptyMessage]="emptyMessage()"
        [config]="config"
        [load]="load()"
        [exportName]="exportName()"
      >
        <ng-template appTableCell="status" let-syllabus>
          <app-status-chip [status]="syllabus.status" />
        </ng-template>
      </app-data-table>
    }
  `,
})
export class SyllabusTable {
  private readonly schoolYears = inject(SchoolYearsService);
  private readonly subjects = inject(SubjectsService);

  /** Router path that the links start with. */
  readonly areaPath = input.required<string>();
  /** Accessible name of the table. */
  readonly label = input.required<string>();
  readonly load = input.required<(query: TableQuery) => Promise<Page<Syllabus>>>();
  readonly emptyMessage = input.required<string>();
  readonly showAuthor = input(true);
  /** There is no export button without it. */
  readonly exportName = input<string>();

  protected readonly options = resource({
    loader: () => Promise.all([this.schoolYears.listAll(), this.subjects.listAll()]),
  });
  protected readonly config = computed<TableConfig<Syllabus> | undefined>(() =>
    this.options.hasValue()
      ? {
          columns: syllabusColumns(this.areaPath(), this.showAuthor() ? undefined : 'author'),
          filters: filtersFrom(...this.options.value()),
          defaultSort: { key: 'updatedAt', direction: 'desc' },
        }
      : undefined,
  );
}

function filtersFrom(schoolYears: SchoolYear[], subjects: Subject[]): TableFilter[] {
  return [
    {
      key: 'status',
      label: 'Status',
      options: SYLLABUS_STATUSES.map((value) => ({
        value,
        label: SYLLABUS_STATUS_LABELS[value],
      })),
    },
    {
      key: 'schoolYearId',
      label: 'School year',
      options: schoolYears.map(({ id, title }) => ({ value: id, label: title })),
    },
    {
      key: 'subjectId',
      label: 'Subject',
      options: subjects.map(({ id, courseCode, title }) => ({
        value: id,
        label: `${courseCode}: ${title}`,
      })),
    },
  ];
}
