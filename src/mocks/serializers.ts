import {
  AppNotification,
  SchoolYearSummary,
  SubjectSummary,
  Syllabus,
  SyllabusComment,
  SyllabusVersion,
  User,
  UserSummary,
} from '../app/core/models';
import {
  CommentRecord,
  db,
  NotificationRecord,
  SyllabusRecord,
  UserRecord,
  VersionRecord,
} from './db';

export function toUser(record: UserRecord): User {
  const { id, employeeId, name, email, department, role, createdAt } = record;
  return { id, employeeId, name, email, department, role, createdAt };
}

export function toUserSummary({ id, name, department }: UserSummary): UserSummary {
  return { id, name, department };
}

export function toSyllabus(record: SyllabusRecord): Syllabus {
  const { authorId, subjectId, schoolYearId, ...rest } = record;
  return {
    ...rest,
    author: userSummary(authorId),
    subject: subjectSummary(subjectId),
    schoolYear: schoolYearSummary(schoolYearId),
  };
}

export function toVersion({ replacedById, ...rest }: VersionRecord): SyllabusVersion {
  return { ...rest, replacedBy: userSummary(replacedById) };
}

export function toComment({ authorId, ...rest }: CommentRecord): SyllabusComment {
  return { ...rest, author: userSummary(authorId) };
}

export function toNotification(record: NotificationRecord): AppNotification {
  const { id, type, title, message, syllabusId, read, createdAt } = record;
  return { id, type, title, message, syllabusId, read, createdAt };
}

export function subjectSummary(subjectId: string): SubjectSummary {
  const { id, courseCode, title } = findRecord(db.subjects, subjectId);
  return { id, courseCode, title };
}

export function schoolYearSummary(schoolYearId: string): SchoolYearSummary {
  const { id, title } = findRecord(db.schoolYears, schoolYearId);
  return { id, title };
}

function userSummary(userId: string): UserSummary {
  return toUserSummary(findRecord([...db.users, ...db.formerUsers], userId));
}

/** For references inside the store: a missing record is a bug in the mock, not a 404. */
function findRecord<T extends { id: string }>(records: T[], id: string): T {
  const record = records.find((candidate) => candidate.id === id);
  if (!record) {
    throw new Error(`The mock store has no record "${id}".`);
  }
  return record;
}
