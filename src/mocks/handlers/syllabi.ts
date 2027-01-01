import {
  CreateCommentRequest,
  Page,
  SaveSyllabusRequest,
  SetSyllabusStatusRequest,
  Syllabus,
  SYLLABUS_STATUS_LABELS,
  SYLLABUS_STATUSES,
  SyllabusComment,
  SyllabusStatus,
  SyllabusVersion,
} from '../../app/core/models';
import { CommentRecord, db, newId, SyllabusRecord, timestamp, UserRecord } from '../db';
import { forbidden, notFound } from '../errors';
import { ListDefinition, listPage } from '../paging';
import { json, noContent, route } from '../route';
import {
  schoolYearSummary,
  subjectSummary,
  toComment,
  toSyllabus,
  toVersion,
} from '../serializers';
import { requireRole, requireUser } from '../session';
import { SYLLABUS_LIST } from '../syllabus-list';
import { LIMITS, oneOf, parseBody, text } from '../validation';

const ALL_SYLLABI_LIST: ListDefinition<Syllabus> = {
  ...SYLLABUS_LIST,
  filters: { ...SYLLABUS_LIST.filters, authorId: { value: ({ author }) => author.id } },
};

export const syllabusHandlers = [
  route('get', '/syllabi', ({ query, sessionUserId }) => {
    const reader = requireUser(sessionUserId);
    const visible = db.syllabi.filter((syllabus) => canRead(reader, syllabus)).map(toSyllabus);
    return json<Page<Syllabus>>(listPage(visible, query, ALL_SYLLABI_LIST));
  }),

  route('get', '/syllabi/:id', ({ id, sessionUserId }) =>
    json<Syllabus>(toSyllabus(requireReadableSyllabus(requireUser(sessionUserId), id))),
  ),

  route('post', '/syllabi', async ({ readBody, sessionUserId }) => {
    const author = requireUser(sessionUserId);
    const values = parseSyllabus(await readBody());
    const createdAt = timestamp();
    const syllabus: SyllabusRecord = {
      ...values,
      id: newId(),
      status: 'needs-review',
      authorId: author.id,
      file: null,
      version: 1,
      createdAt,
      updatedAt: createdAt,
    };
    db.syllabi.push(syllabus);
    return json<Syllabus>(toSyllabus(syllabus), 201);
  }),

  route('put', '/syllabi/:id', async ({ id, readBody, sessionUserId }) => {
    const editor = requireUser(sessionUserId);
    const syllabus = requireEditableSyllabus(editor, id);
    const values = parseSyllabus(await readBody(), syllabus.schoolYearId);
    const updatedAt = timestamp();
    db.versions.push({
      id: newId(),
      syllabusId: syllabus.id,
      title: syllabus.title,
      description: syllabus.description,
      status: syllabus.status,
      subject: subjectSummary(syllabus.subjectId),
      schoolYear: schoolYearSummary(syllabus.schoolYearId),
      file: syllabus.file,
      version: syllabus.version,
      replacedById: editor.id,
      replacedAt: updatedAt,
    });
    Object.assign(syllabus, values, {
      status: 'needs-review' satisfies SyllabusStatus,
      version: syllabus.version + 1,
      updatedAt,
    });
    return json<Syllabus>(toSyllabus(syllabus));
  }),

  route('put', '/syllabi/:id/status', async ({ id, readBody, sessionUserId }) => {
    const reviewer = requireRole(sessionUserId, 'administrator', 'area-chair');
    const syllabus = findSyllabus(id);
    const { status } = parseBody<SetSyllabusStatusRequest>(await readBody(), {
      status: oneOf(SYLLABUS_STATUSES),
    });
    if (status !== syllabus.status) {
      syllabus.status = status;
      syllabus.updatedAt = timestamp();
      notifyAuthor(syllabus, reviewer);
    }
    return json<Syllabus>(toSyllabus(syllabus));
  }),

  route('delete', '/syllabi/:id', ({ id, sessionUserId }) => {
    const syllabus = requireEditableSyllabus(requireUser(sessionUserId), id);
    const belongsToOther = ({ syllabusId }: { syllabusId: string }) => syllabusId !== syllabus.id;
    db.syllabi = db.syllabi.filter((candidate) => candidate !== syllabus);
    db.versions = db.versions.filter(belongsToOther);
    db.comments = db.comments.filter(belongsToOther);
    db.notifications = db.notifications.filter(belongsToOther);
    return noContent();
  }),

  route('get', '/syllabi/:id/versions', ({ id, sessionUserId }) => {
    const syllabus = requireReadableSyllabus(requireUser(sessionUserId), id);
    const versions = db.versions
      .filter(({ syllabusId }) => syllabusId === syllabus.id)
      .sort((a, b) => b.version - a.version);
    return json<SyllabusVersion[]>(versions.map(toVersion));
  }),

  route('get', '/syllabi/:id/comments', ({ id, sessionUserId }) => {
    const syllabus = requireReadableSyllabus(requireUser(sessionUserId), id);
    const comments = db.comments
      .filter(({ syllabusId }) => syllabusId === syllabus.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return json<SyllabusComment[]>(comments.map(toComment));
  }),

  route('post', '/syllabi/:id/comments', async ({ id, readBody, sessionUserId }) => {
    const author = requireUser(sessionUserId);
    const syllabus = requireReadableSyllabus(author, id);
    const { body } = parseBody<CreateCommentRequest>(await readBody(), {
      body: text(LIMITS.comment),
    });
    const comment: CommentRecord = {
      id: newId(),
      syllabusId: syllabus.id,
      authorId: author.id,
      body,
      createdAt: timestamp(),
    };
    db.comments.push(comment);
    return json<SyllabusComment>(toComment(comment), 201);
  }),
];

function findSyllabus(id: string): SyllabusRecord {
  const syllabus = db.syllabi.find((candidate) => candidate.id === id);
  if (!syllabus) {
    throw notFound('Syllabus');
  }
  return syllabus;
}

function requireReadableSyllabus(reader: UserRecord, id: string): SyllabusRecord {
  const syllabus = findSyllabus(id);
  if (!canRead(reader, syllabus)) {
    throw forbidden();
  }
  return syllabus;
}

function requireEditableSyllabus(editor: UserRecord, id: string): SyllabusRecord {
  const syllabus = findSyllabus(id);
  if (editor.role !== 'administrator' && syllabus.authorId !== editor.id) {
    throw forbidden();
  }
  return syllabus;
}

function canRead(reader: UserRecord, syllabus: SyllabusRecord): boolean {
  return reader.role !== 'faculty' || syllabus.authorId === reader.id;
}

/** `currentSchoolYearId` may stay selected after that school year has closed. */
function parseSyllabus(
  body: Record<string, unknown>,
  currentSchoolYearId?: string,
): SaveSyllabusRequest {
  return parseBody<SaveSyllabusRequest>(body, {
    title: text(LIMITS.title),
    description: text(LIMITS.description),
    subjectId: (raw) =>
      db.subjects.some(({ id }) => id === raw)
        ? { value: String(raw) }
        : { error: 'Choose an existing subject.' },
    schoolYearId: (raw) => {
      const schoolYear = db.schoolYears.find(({ id }) => id === raw);
      if (!schoolYear) {
        return { error: 'Choose an existing school year.' };
      }
      return schoolYear.status === 'closed' && schoolYear.id !== currentSchoolYearId
        ? { error: 'This school year is closed.' }
        : { value: schoolYear.id };
    },
  });
}

function notifyAuthor(syllabus: SyllabusRecord, reviewer: UserRecord): void {
  const authorHasAccount = db.users.some(({ id }) => id === syllabus.authorId);
  if (syllabus.authorId === reviewer.id || !authorHasAccount) {
    return;
  }
  const label = SYLLABUS_STATUS_LABELS[syllabus.status];
  db.notifications.push({
    id: newId(),
    userId: syllabus.authorId,
    type: 'syllabus-status-changed',
    title: `Syllabus status: ${label}`,
    message: `${reviewer.name} changed the status of "${syllabus.title}" to ${label}.`,
    syllabusId: syllabus.id,
    read: false,
    createdAt: syllabus.updatedAt,
  });
}
