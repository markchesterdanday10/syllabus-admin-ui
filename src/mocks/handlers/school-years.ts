import {
  Page,
  SaveSchoolYearRequest,
  SCHOOL_YEAR_STATUSES,
  SchoolYear,
} from '../../app/core/models';
import { db, newId, timestamp } from '../db';
import { conflict, notFound, validationFailed } from '../errors';
import { ListDefinition, listPage } from '../paging';
import { json, noContent, route } from '../route';
import { requireRole, requireUser } from '../session';
import { calendarDate, oneOf, parseBody } from '../validation';

const SCHOOL_YEAR_LIST: ListDefinition<SchoolYear> = {
  sorts: {
    startDate: ({ startDate }) => startDate,
    title: ({ title }) => title,
    createdAt: ({ createdAt }) => createdAt,
  },
  defaultSort: 'startDate',
  defaultDirection: 'desc',
  filters: { status: { value: ({ status }) => status, allowed: SCHOOL_YEAR_STATUSES } },
  search: ({ title }) => [title],
};

export const schoolYearHandlers = [
  route('get', '/school-years', ({ query, sessionUserId }) => {
    requireUser(sessionUserId);
    return json<Page<SchoolYear>>(listPage(db.schoolYears, query, SCHOOL_YEAR_LIST));
  }),

  route('get', '/school-years/:id', ({ id, sessionUserId }) => {
    requireUser(sessionUserId);
    return json<SchoolYear>(findSchoolYear(id));
  }),

  route('post', '/school-years', async ({ readBody, sessionUserId }) => {
    requireRole(sessionUserId, 'administrator');
    const values = parseSchoolYear(await readBody());
    const title = uniqueTitle(values);
    const schoolYear: SchoolYear = { ...values, title, id: newId(), createdAt: timestamp() };
    db.schoolYears.push(schoolYear);
    return json<SchoolYear>(schoolYear, 201);
  }),

  route('put', '/school-years/:id', async ({ id, readBody, sessionUserId }) => {
    requireRole(sessionUserId, 'administrator');
    const schoolYear = findSchoolYear(id);
    const values = parseSchoolYear(await readBody());
    const title = uniqueTitle(values, schoolYear.id);
    Object.assign(schoolYear, values, { title });
    return json<SchoolYear>(schoolYear);
  }),

  route('delete', '/school-years/:id', ({ id, sessionUserId }) => {
    requireRole(sessionUserId, 'administrator');
    const schoolYear = findSchoolYear(id);
    if (db.syllabi.some(({ schoolYearId }) => schoolYearId === schoolYear.id)) {
      throw conflict('This school year is still used by a syllabus.');
    }
    db.schoolYears = db.schoolYears.filter((candidate) => candidate !== schoolYear);
    return noContent();
  }),
];

function findSchoolYear(id: string): SchoolYear {
  const schoolYear = db.schoolYears.find((candidate) => candidate.id === id);
  if (!schoolYear) {
    throw notFound('School year');
  }
  return schoolYear;
}

function parseSchoolYear(body: Record<string, unknown>): SaveSchoolYearRequest {
  const values = parseBody<SaveSchoolYearRequest>(body, {
    startDate: calendarDate,
    endDate: calendarDate,
    status: oneOf(SCHOOL_YEAR_STATUSES),
  });
  // Plain comparison works because both are YYYY-MM-DD.
  if (values.endDate <= values.startDate) {
    throw validationFailed({ endDate: 'The end date must be after the start date.' });
  }
  return values;
}

/** The title is made from the two years, so the conflict is reported on the start date. */
function uniqueTitle({ startDate, endDate }: SaveSchoolYearRequest, exceptId?: string): string {
  const title = `SY ${startDate.slice(0, 4)}-${endDate.slice(0, 4)}`;
  if (db.schoolYears.some((year) => year.id !== exceptId && year.title === title)) {
    const message = `${title} already exists.`;
    throw conflict(message, { startDate: message });
  }
  return title;
}
