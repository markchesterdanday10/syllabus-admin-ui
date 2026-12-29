import { Syllabus, SYLLABUS_STATUSES } from '../app/core/models';
import { ListDefinition } from './paging';

/** Shared by `/syllabi` and `/users/:id/syllabi`; only the former adds an author filter. */
export const SYLLABUS_LIST: ListDefinition<Syllabus> = {
  sorts: {
    updatedAt: ({ updatedAt }) => updatedAt,
    createdAt: ({ createdAt }) => createdAt,
    title: ({ title }) => title,
    status: ({ status }) => status,
    author: ({ author }) => author.name,
  },
  defaultSort: 'updatedAt',
  defaultDirection: 'desc',
  filters: {
    status: { value: ({ status }) => status, allowed: SYLLABUS_STATUSES },
    subjectId: { value: ({ subject }) => subject.id },
    schoolYearId: { value: ({ schoolYear }) => schoolYear.id },
  },
  search: ({ title, author, subject }) => [title, author.name, subject.courseCode],
};
