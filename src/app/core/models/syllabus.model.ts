import { SchoolYearSummary } from './school-year.model';
import { SubjectSummary } from './subject.model';
import { UserSummary } from './user.model';

export const SYLLABUS_STATUSES = ['needs-review', 'needs-revisions', 'approved'] as const;
export type SyllabusStatus = (typeof SYLLABUS_STATUSES)[number];

export const SYLLABUS_STATUS_LABELS: Record<SyllabusStatus, string> = {
  'needs-review': 'Needs review',
  'needs-revisions': 'Needs revisions',
  approved: 'Approved',
};

/** Metadata only. Uploading and downloading files is deferred to a later phase. */
export interface SyllabusFile {
  name: string;
  mimeType: string;
  sizeBytes: number;
}

export interface Syllabus {
  id: string;
  title: string;
  description: string;
  status: SyllabusStatus;
  author: UserSummary;
  subject: SubjectSummary;
  schoolYear: SchoolYearSummary;
  /** Always null for records created before file upload is built. */
  file: SyllabusFile | null;
  /** Starts at 1 and increases by one with each edit. */
  version: number;
  createdAt: string;
  updatedAt: string;
}

/** A past state of a syllabus, recorded each time it is edited. */
export interface SyllabusVersion extends Pick<
  Syllabus,
  'title' | 'description' | 'status' | 'subject' | 'schoolYear' | 'file' | 'version'
> {
  id: string;
  syllabusId: string;
  /** Who made the edit that replaced this version. */
  replacedBy: UserSummary;
  replacedAt: string;
}

export interface SaveSyllabusRequest {
  title: string;
  description: string;
  subjectId: string;
  schoolYearId: string;
}

export interface SetSyllabusStatusRequest {
  status: SyllabusStatus;
}

export interface SyllabusComment {
  id: string;
  syllabusId: string;
  author: UserSummary;
  body: string;
  createdAt: string;
}

export interface CreateCommentRequest {
  body: string;
}
