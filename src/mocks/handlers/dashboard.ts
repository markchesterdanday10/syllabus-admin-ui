import { DashboardSummary, DEPARTMENTS, SYLLABUS_STATUSES } from '../../app/core/models';
import { db } from '../db';
import { compare } from '../paging';
import { json, route } from '../route';
import { schoolYearSummary, subjectSummary, toSyllabus } from '../serializers';
import { requireRole } from '../session';

const RECENT_COUNT = 5;

export const dashboardHandlers = [
  route('get', '/dashboard', ({ sessionUserId }) => {
    requireRole(sessionUserId, 'administrator', 'area-chair');
    return json<DashboardSummary>({
      syllabiByStatus: SYLLABUS_STATUSES.map((status) => ({
        status,
        count: db.syllabi.filter((syllabus) => syllabus.status === status).length,
      })),
      usersByDepartment: DEPARTMENTS.map((department) => ({
        department,
        count: db.users.filter((user) => user.department === department).length,
      })),
      syllabiBySchoolYear: [...db.schoolYears]
        .sort((a, b) => compare(b.startDate, a.startDate))
        .map(({ id }) => ({
          schoolYear: schoolYearSummary(id),
          count: db.syllabi.filter(({ schoolYearId }) => schoolYearId === id).length,
        })),
      syllabiBySubject: [...db.subjects]
        .sort((a, b) => compare(a.courseCode, b.courseCode))
        .map(({ id }) => ({
          subject: subjectSummary(id),
          count: db.syllabi.filter(({ subjectId }) => subjectId === id).length,
        })),
      recentSyllabi: [...db.syllabi]
        .sort((a, b) => compare(b.updatedAt, a.updatedAt))
        .slice(0, RECENT_COUNT)
        .map(toSyllabus),
    });
  }),
];
