import { accountHandlers } from './account';
import { authHandlers } from './auth';
import { dashboardHandlers } from './dashboard';
import { notificationHandlers } from './notifications';
import { schoolYearHandlers } from './school-years';
import { subjectHandlers } from './subjects';
import { syllabusHandlers } from './syllabi';
import { userHandlers } from './users';

export const handlers = [
  ...authHandlers,
  ...accountHandlers,
  ...userHandlers,
  ...subjectHandlers,
  ...schoolYearHandlers,
  ...syllabusHandlers,
  ...notificationHandlers,
  ...dashboardHandlers,
];
