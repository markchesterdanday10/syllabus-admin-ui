import {
  AppNotification,
  SchoolYear,
  Subject,
  Syllabus,
  SyllabusComment,
  SyllabusVersion,
  User,
  UserSummary,
} from '../app/core/models';
import { createSeed } from './seed';

export interface UserRecord extends User {
  /** Never leaves the store: responses are built with `toUser`. */
  password: string;
}

export interface SyllabusRecord extends Omit<Syllabus, 'author' | 'subject' | 'schoolYear'> {
  authorId: string;
  subjectId: string;
  schoolYearId: string;
}

/**
 * The subject and school year are copied rather than referenced, so a subject that only past
 * versions mention can still be deleted.
 */
export interface VersionRecord extends Omit<SyllabusVersion, 'replacedBy'> {
  replacedById: string;
}

export interface CommentRecord extends Omit<SyllabusComment, 'author'> {
  authorId: string;
}

export interface NotificationRecord extends AppNotification {
  userId: string;
}

export interface Database {
  users: UserRecord[];
  /** Deleted accounts, kept because their syllabi and comments still name them. */
  formerUsers: UserSummary[];
  subjects: Subject[];
  schoolYears: SchoolYear[];
  syllabi: SyllabusRecord[];
  versions: VersionRecord[];
  comments: CommentRecord[];
  notifications: NotificationRecord[];
  /** Wrong passwords in a row, by email. The real server forgets them after 15 minutes. */
  failedLogins: Record<string, number>;
  /** Whose password the mock reset token changes. */
  passwordResetUserId: string;
}

export const db: Database = createSeed();

export function resetDb(): void {
  Object.assign(db, createSeed());
}

export function newId(): string {
  return crypto.randomUUID();
}

let lastTimestamp = 0;

/** The current time, always later than the previous call, so "newest first" is never a tie. */
export function timestamp(): string {
  lastTimestamp = Math.max(Date.now(), lastTimestamp + 1);
  return new Date(lastTimestamp).toISOString();
}
