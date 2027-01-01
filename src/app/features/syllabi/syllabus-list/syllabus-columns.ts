import { Syllabus, SYLLABUS_STATUS_LABELS } from '../../../core/models';
import { formatDate } from '../../../shared/format';
import { TableColumn } from '../../../shared/interface/table.interface';

/** The columns of every list of syllabi, without the one that would be the same in all rows. */
export function syllabusColumns(
  areaPath: string,
  leaveOut?: 'author' | 'subject',
): TableColumn<Syllabus>[] {
  const columns: TableColumn<Syllabus>[] = [
    {
      key: 'title',
      header: 'Title',
      value: ({ title }) => title,
      sortable: true,
      link: ({ id }) => `${areaPath}/${id}`,
    },
    { key: 'author', header: 'Author', value: ({ author }) => author.name, sortable: true },
    { key: 'subject', header: 'Subject', value: ({ subject }) => subject.courseCode },
    { key: 'schoolYear', header: 'School year', value: ({ schoolYear }) => schoolYear.title },
    {
      key: 'status',
      header: 'Status',
      value: ({ status }) => SYLLABUS_STATUS_LABELS[status],
      sortable: true,
    },
    {
      key: 'updatedAt',
      header: 'Last update',
      value: ({ updatedAt }) => formatDate(updatedAt),
      sortable: true,
    },
  ];
  return columns.filter(({ key }) => key !== leaveOut);
}
