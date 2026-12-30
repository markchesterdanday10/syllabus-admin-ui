import {
  Department,
  Role,
  SchoolYear,
  Subject,
  SYLLABUS_STATUS_LABELS,
  SyllabusFile,
  SyllabusStatus,
} from '../app/core/models';
import type {
  CommentRecord,
  Database,
  NotificationRecord,
  SyllabusRecord,
  UserRecord,
  VersionRecord,
} from './db';

/** Every seeded account uses this password. All people and content here are invented. */
export const SEED_PASSWORD = 'password123';

export const SEED_IDS = {
  admin: 'user-01',
  chair: 'user-02',
  faculty: 'user-03',
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Fixed dates counted from 1 June 2026, so the seed is the same on every load. */
function day(offset: number, hour = 9): string {
  return new Date(Date.UTC(2026, 5, 1, hour) + offset * DAY_MS).toISOString();
}

const id = (prefix: string, number: number) => `${prefix}-${String(number).padStart(2, '0')}`;

type UserRow = [name: string, emailName: string, department: Department, role: Role];

const USERS: UserRow[] = [
  ['Alex Rivera', 'admin', 'wmad', 'administrator'],
  ['Morgan Lee', 'chair', 'wmad', 'area-chair'],
  ['Sam Torres', 'faculty', 'wmad', 'faculty'],
  ['Priya Nair', 'priya.nair', 'business-analytics', 'administrator'],
  ['Jordan Blake', 'jordan.blake', 'business-analytics', 'area-chair'],
  ['Casey Kim', 'casey.kim', 'service-management', 'area-chair'],
  ['Taylor Quinn', 'taylor.quinn', 'wmad', 'faculty'],
  ['Robin Castillo', 'robin.castillo', 'wmad', 'faculty'],
  ['Jamie Okafor', 'jamie.okafor', 'business-analytics', 'faculty'],
  ['Avery Santos', 'avery.santos', 'business-analytics', 'faculty'],
  ['Riley Chen', 'riley.chen', 'business-analytics', 'faculty'],
  ['Drew Mendoza', 'drew.mendoza', 'service-management', 'faculty'],
  ['Harper Singh', 'harper.singh', 'service-management', 'faculty'],
  ['Quinn Delgado', 'quinn.delgado', 'service-management', 'faculty'],
  ['Skyler Evans', 'skyler.evans', 'service-management', 'faculty'],
];

type SubjectRow = [courseCode: string, title: string, creditUnits: number, description: string];

/** The last two are not used by any syllabus, so they can be deleted. */
const SUBJECTS: SubjectRow[] = [
  ['WMAD-101', 'Web Fundamentals', 3, 'HTML, CSS and JavaScript basics.'],
  ['WMAD-201', 'Mobile App Development', 4, 'Building and testing small mobile apps.'],
  ['WMAD-202', 'Server-Side Programming', 3, 'HTTP services, databases and sessions.'],
  ['WMAD-301', 'Interface Design Studio', 2.5, 'Accessible interface design and critique.'],
  ['BA-101', 'Introduction to Analytics', 3, 'Asking and answering questions with data.'],
  ['BA-201', 'Data Visualization', 3, 'Choosing, building and explaining charts.'],
  ['BA-202', 'Applied Statistics', 4, 'Sampling, estimation and testing.'],
  ['SM-101', 'Service Operations', 3, 'How service teams plan and run their work.'],
  ['SM-201', 'IT Service Management', 3, 'Incidents, changes and service levels.'],
  ['SM-202', 'Customer Experience', 1.5, 'Mapping and improving customer journeys.'],
  ['BA-301', 'Forecasting Methods', 3, 'Time series and simple forecasting models.'],
  ['SM-301', 'Service Design Capstone', 6, 'A term-long service design project.'],
];

/** The last one is not used by any syllabus, so it can be deleted. */
const SCHOOL_YEARS: Pick<SchoolYear, 'startDate' | 'endDate' | 'status'>[] = [
  { startDate: '2024-08-05', endDate: '2025-05-30', status: 'closed' },
  { startDate: '2025-08-04', endDate: '2026-05-29', status: 'closed' },
  { startDate: '2026-08-03', endDate: '2027-05-28', status: 'open' },
  { startDate: '2027-08-02', endDate: '2028-05-26', status: 'open' },
];

const REVIEW: SyllabusStatus = 'needs-review';
const REVISE: SyllabusStatus = 'needs-revisions';
const DONE: SyllabusStatus = 'approved';

type SyllabusRow = [
  author: number,
  subject: number,
  schoolYear: number,
  label: string,
  status: SyllabusStatus,
  pastVersions: number,
  file?: SyllabusFile,
];

const pdf = (name: string, sizeBytes: number): SyllabusFile => ({
  name,
  mimeType: 'application/pdf',
  sizeBytes,
});

/** Oldest first. Sam Torres (3) has 11, enough for a second page. */
const SYLLABI: SyllabusRow[] = [
  [3, 1, 1, 'Day section', DONE, 2, pdf('web-fundamentals-day.pdf', 184320)],
  [7, 2, 1, 'Day section', DONE, 0],
  [9, 5, 1, 'Morning section', DONE, 1],
  [12, 8, 1, 'Day section', DONE, 0, pdf('service-operations.pdf', 96256)],
  [3, 3, 1, 'Evening section', DONE, 0],
  [10, 6, 1, 'Studio section', DONE, 0],
  [13, 9, 1, 'Day section', REVISE, 1],
  [3, 1, 2, 'Day section', DONE, 1],
  [8, 4, 2, 'Studio section', DONE, 0],
  [11, 7, 2, 'Day section', DONE, 2],
  [3, 2, 2, 'Evening section', REVISE, 0],
  [14, 10, 2, 'Weekend section', DONE, 0],
  [9, 5, 2, 'Morning section', DONE, 0],
  [3, 3, 2, 'Day section', DONE, 1],
  [2, 1, 2, 'Honours section', DONE, 0],
  [15, 8, 2, 'Evening section', REVIEW, 0],
  [3, 1, 3, 'Day section', DONE, 1, pdf('web-fundamentals-2026.pdf', 201728)],
  [7, 2, 3, 'Day section', REVISE, 1],
  [10, 6, 3, 'Studio section', REVIEW, 0],
  [3, 1, 3, 'Evening section', REVIEW, 0],
  [12, 8, 3, 'Day section', DONE, 0],
  [3, 2, 3, 'Day section', REVISE, 2],
  [11, 7, 3, 'Day section', REVIEW, 1],
  [3, 2, 3, 'Evening section', REVIEW, 0],
  [13, 9, 3, 'Day section', REVISE, 0],
  [5, 5, 3, 'Honours section', DONE, 0],
  [3, 3, 3, 'Day section', DONE, 0],
  [8, 4, 3, 'Studio section', REVISE, 1],
  [3, 4, 3, 'Evening section', REVIEW, 0],
  [14, 10, 3, 'Weekend section', REVIEW, 0],
];

type CommentRow = [syllabus: number, author: number, body: string];

const COMMENTS: CommentRow[] = [
  [1, 2, 'The weekly outline is clear. Approved.'],
  [7, 6, 'Please add the grading breakdown.'],
  [11, 2, 'The project deadline falls on a holiday. Please move it.'],
  [11, 3, 'Thanks, I will move it to the following week.'],
  [18, 2, 'Please list the devices students need.'],
  [22, 2, 'Weeks 6 and 7 cover the same topic.'],
  [22, 3, 'Week 7 should be testing. I will correct it.'],
  [22, 1, 'Please also update the reading list.'],
  [25, 6, 'The learning outcomes need to be measurable.'],
  [28, 2, 'Add an accessibility topic before the midterm.'],
];

/** A new copy each time, so handlers can change it freely. */
export function createSeed(): Database {
  const users = USERS.map(([name, emailName, department, role], index): UserRecord => ({
    id: id('user', index + 1),
    employeeId: `EMP-${String(index + 1).padStart(4, '0')}`,
    name,
    email: `${emailName}@example.com`,
    department,
    role,
    createdAt: day(index - 700),
    password: SEED_PASSWORD,
  }));

  const subjects = SUBJECTS.map(
    ([courseCode, title, creditUnits, description], index): Subject => ({
      id: id('subject', index + 1),
      courseCode,
      title,
      description,
      creditUnits,
      createdAt: day(index - 690),
      updatedAt: day(index - 690),
    }),
  );

  const schoolYears = SCHOOL_YEARS.map((year, index): SchoolYear => ({
    ...year,
    id: id('school-year', index + 1),
    title: `SY ${year.startDate.slice(0, 4)}-${year.endDate.slice(0, 4)}`,
    createdAt: day(index - 680),
  }));

  const syllabi: SyllabusRecord[] = [];
  const versions: VersionRecord[] = [];
  const notifications: NotificationRecord[] = [];

  SYLLABI.forEach(([author, subject, schoolYear, label, status, pastVersions, file], index) => {
    const number = index + 1;
    const { title: subjectTitle, id: subjectId, courseCode } = subjects[subject - 1];
    const { id: schoolYearId, title: schoolYearTitle } = schoolYears[schoolYear - 1];
    const authorId = id('user', author);
    // Two years ago, last year and this year, in the order of the rows.
    const created = (schoolYear - 3) * 365 + number;
    const updatedAt = day(created + pastVersions * 5 + 20, 14);
    const syllabus: SyllabusRecord = {
      id: id('syllabus', number),
      title: `${subjectTitle}: ${label}`,
      description: `Weekly topics, activities and grading for ${subjectTitle}, ${schoolYearTitle}.`,
      status,
      authorId,
      subjectId,
      schoolYearId,
      file: file ?? null,
      version: pastVersions + 1,
      createdAt: day(created),
      updatedAt,
    };
    syllabi.push(syllabus);

    for (let version = 1; version <= pastVersions; version++) {
      versions.push({
        id: `${syllabus.id}-version-${version}`,
        syllabusId: syllabus.id,
        title: `${syllabus.title} (draft ${version})`,
        description: `Draft ${version}. ${syllabus.description}`,
        status: REVISE,
        subject: { id: subjectId, courseCode, title: subjectTitle },
        schoolYear: { id: schoolYearId, title: schoolYearTitle },
        file: syllabus.file,
        version,
        replacedById: authorId,
        replacedAt: day(created + version * 5),
      });
    }

    if (status !== REVIEW) {
      const statusLabel = SYLLABUS_STATUS_LABELS[status];
      notifications.push({
        id: id('notification', notifications.length + 1),
        userId: authorId,
        type: 'syllabus-status-changed',
        title: `Syllabus status: ${statusLabel}`,
        message: `Alex Rivera changed the status of "${syllabus.title}" to ${statusLabel}.`,
        syllabusId: syllabus.id,
        // Only this school year's notifications are still unread.
        read: schoolYear < 3,
        createdAt: updatedAt,
      });
    }
  });

  const comments = COMMENTS.map(([syllabus, author, body], index): CommentRecord => {
    const { id: syllabusId, updatedAt } = syllabi[syllabus - 1];
    return {
      id: id('comment', index + 1),
      syllabusId,
      authorId: id('user', author),
      body,
      createdAt: new Date(Date.parse(updatedAt) + (index + 1) * 60 * 60 * 1000).toISOString(),
    };
  });

  return {
    users,
    formerUsers: [],
    subjects,
    schoolYears,
    syllabi,
    versions,
    comments,
    notifications,
    failedLogins: {},
    passwordResetUserId: SEED_IDS.faculty,
  };
}
