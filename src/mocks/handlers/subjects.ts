import { Page, SaveSubjectRequest, Subject } from '../../app/core/models';
import { db, newId, timestamp } from '../db';
import { conflict, notFound } from '../errors';
import { ListDefinition, listPage } from '../paging';
import { json, noContent, route } from '../route';
import { requireRole, requireUser } from '../session';
import { creditUnits, LIMITS, parseBody, text } from '../validation';

const SUBJECT_LIST: ListDefinition<Subject> = {
  sorts: {
    courseCode: ({ courseCode }) => courseCode,
    title: ({ title }) => title,
    creditUnits: (subject) => subject.creditUnits,
    createdAt: ({ createdAt }) => createdAt,
  },
  defaultSort: 'courseCode',
  defaultDirection: 'asc',
  search: ({ courseCode, title }) => [courseCode, title],
};

export const subjectHandlers = [
  route('get', '/subjects', ({ query, sessionUserId }) => {
    requireUser(sessionUserId);
    return json<Page<Subject>>(listPage(db.subjects, query, SUBJECT_LIST));
  }),

  route('get', '/subjects/:id', ({ id, sessionUserId }) => {
    requireUser(sessionUserId);
    return json<Subject>(findSubject(id));
  }),

  route('post', '/subjects', async ({ readBody, sessionUserId }) => {
    requireRole(sessionUserId, 'administrator');
    const values = parseSubject(await readBody());
    requireUniqueCourseCode(values.courseCode);
    const createdAt = timestamp();
    const subject: Subject = { ...values, id: newId(), createdAt, updatedAt: createdAt };
    db.subjects.push(subject);
    return json<Subject>(subject, 201);
  }),

  route('put', '/subjects/:id', async ({ id, readBody, sessionUserId }) => {
    requireRole(sessionUserId, 'administrator');
    const subject = findSubject(id);
    const values = parseSubject(await readBody());
    requireUniqueCourseCode(values.courseCode, subject.id);
    Object.assign(subject, values, { updatedAt: timestamp() });
    return json<Subject>(subject);
  }),

  route('delete', '/subjects/:id', ({ id, sessionUserId }) => {
    requireRole(sessionUserId, 'administrator');
    const subject = findSubject(id);
    if (db.syllabi.some(({ subjectId }) => subjectId === subject.id)) {
      throw conflict('This subject is still used by a syllabus.');
    }
    db.subjects = db.subjects.filter((candidate) => candidate !== subject);
    return noContent();
  }),
];

function findSubject(id: string): Subject {
  const subject = db.subjects.find((candidate) => candidate.id === id);
  if (!subject) {
    throw notFound('Subject');
  }
  return subject;
}

function parseSubject(body: Record<string, unknown>): SaveSubjectRequest {
  return parseBody<SaveSubjectRequest>(body, {
    courseCode: text(LIMITS.courseCode),
    title: text(LIMITS.title),
    description: text(LIMITS.description),
    creditUnits,
  });
}

function requireUniqueCourseCode(courseCode: string, exceptId?: string): void {
  const wanted = courseCode.toLowerCase();
  if (db.subjects.some((s) => s.id !== exceptId && s.courseCode.toLowerCase() === wanted)) {
    const message = 'This course code is already in use.';
    throw conflict(message, { courseCode: message });
  }
}
