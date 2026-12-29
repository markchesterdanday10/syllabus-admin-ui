import {
  AppNotification,
  Page,
  Syllabus,
  SyllabusComment,
  SyllabusVersion,
} from '../../app/core/models';
import { db } from '../db';
import { call, expectError, signInAs, useMockApi } from '../testing';

/** Seeded: 11 and 22 are by faculty@example.com, 18 is by someone else in the same department. */
const OWN = '/syllabi/syllabus-22';
const OWN_CLOSED_YEAR = '/syllabi/syllabus-11';
const OTHERS = '/syllabi/syllabus-18';

const VALUES = {
  title: ' New syllabus ',
  description: ' Weekly topics. ',
  subjectId: 'subject-02',
  schoolYearId: 'school-year-03',
};

const list = async (query = '') => (await call<Page<Syllabus>>('GET', `/syllabi${query}`)).body;

describe('syllabus handlers', () => {
  useMockApi();

  describe('reading', () => {
    it('lists newest changes first, and every department for a chair', async () => {
      signInAs('chair');
      const { items, total } = await list('?pageSize=100');
      expect(total).toBe(30);
      const dates = items.map(({ updatedAt }) => updatedAt);
      expect(dates).toEqual([...dates].sort().reverse());
      expect(new Set(items.map(({ author }) => author.department)).size).toBe(3);
      expect((await call('GET', '/syllabi/syllabus-03')).status).toBe(200);
    });

    it('filters, searches and sorts', async () => {
      signInAs('admin');
      const statuses = ['needs-review', 'needs-revisions', 'approved'];
      const totals = await Promise.all(statuses.map((s) => list(`?status=${s}`)));
      expect(totals.map(({ total }) => total)).toEqual([7, 6, 17]);
      expect((await list('?subjectId=subject-04')).total).toBe(3);
      expect((await list('?schoolYearId=school-year-01')).total).toBe(7);
      expect((await list('?authorId=user-09')).total).toBe(2);
      expect((await list('?authorId=nope')).total).toBe(0);
      expect((await list('?search=weekend')).total).toBe(2);
      expect((await list('?search=okafor')).total).toBe(2);
      expect((await list('?search=sm-201')).total).toBe(2);
      expect((await list('?sort=author&direction=asc')).items[0].author.name).toBe('Avery Santos');
      await expectError(call('GET', '/syllabi?status=nope'), 422, 'validation-failed', ['status']);
    });

    it('gives faculty only their own, and an empty page for another author', async () => {
      signInAs('faculty');
      const { items, total } = await list('?pageSize=100');
      expect(total).toBe(11);
      expect(items.every(({ author }) => author.id === 'user-03')).toBe(true);
      expect(await list('?authorId=user-07')).toMatchObject({ items: [], total: 0 });
    });

    it("refuses faculty someone else's syllabus, comments and versions", async () => {
      signInAs('faculty');
      for (const path of ['', '/comments', '/versions']) {
        await expectError(call('GET', `${OTHERS}${path}`), 403, 'forbidden');
        expect((await call('GET', `${OWN}${path}`)).status).toBe(200);
        await expectError(call('GET', `/syllabi/nope${path}`), 404, 'not-found');
      }
    });
  });

  describe('creating', () => {
    it('sets the author, status, version and file on the server', async () => {
      signInAs('chair');
      const { status, body } = await call<Syllabus>('POST', '/syllabi', {
        ...VALUES,
        status: 'approved',
        version: 9,
      });
      expect(status).toBe(201);
      expect(body).toMatchObject({
        title: 'New syllabus',
        description: 'Weekly topics.',
        status: 'needs-review',
        author: { id: 'user-02', name: 'Morgan Lee', department: 'wmad' },
        subject: { id: 'subject-02', courseCode: 'WMAD-201' },
        schoolYear: { id: 'school-year-03', title: 'SY 2026-2027' },
        file: null,
        version: 1,
      });
      expect((await list()).items[0]).toEqual(body);
    });

    it('validates text and references, and refuses a closed school year', async () => {
      signInAs('faculty');
      await expectError(call('POST', '/syllabi', {}), 422, 'validation-failed', [
        'title',
        'description',
        'subjectId',
        'schoolYearId',
      ]);
      await expectError(
        call('POST', '/syllabi', { ...VALUES, subjectId: 'nope', schoolYearId: 'nope' }),
        422,
        'validation-failed',
        ['subjectId', 'schoolYearId'],
      );
      await expectError(
        call('POST', '/syllabi', { ...VALUES, schoolYearId: 'school-year-01' }),
        422,
        'validation-failed',
        ['schoolYearId'],
      );
    });
  });

  describe('editing', () => {
    it('keeps the prior state as a version and goes back to review', async () => {
      signInAs('admin');
      const { body: before } = await call<Syllabus>('GET', '/syllabi/syllabus-17');
      const { status, body } = await call<Syllabus>('PUT', '/syllabi/syllabus-17', VALUES);
      expect(status).toBe(200);
      expect(body).toMatchObject({
        title: 'New syllabus',
        status: 'needs-review',
        version: before.version + 1,
        author: before.author,
        file: before.file,
        createdAt: before.createdAt,
      });

      const versions = await call<SyllabusVersion[]>('GET', '/syllabi/syllabus-17/versions');
      expect(versions.body.map(({ version }) => version)).toEqual([2, 1]);
      expect(versions.body[0]).toMatchObject({
        syllabusId: before.id,
        title: before.title,
        description: before.description,
        status: 'approved',
        subject: before.subject,
        schoolYear: before.schoolYear,
        file: before.file,
        replacedBy: { id: 'user-01', name: 'Alex Rivera', department: 'wmad' },
        replacedAt: body.updatedAt,
      });
    });

    it('allows the author and administrators only, checked before validation', async () => {
      signInAs('faculty');
      expect((await call('PUT', OWN, VALUES)).status).toBe(200);
      await expectError(call('PUT', OTHERS, {}), 403, 'forbidden');
      await expectError(call('DELETE', OTHERS), 403, 'forbidden');
      signInAs('chair');
      await expectError(call('PUT', OTHERS, {}), 403, 'forbidden');
      await expectError(call('DELETE', OTHERS), 403, 'forbidden');
    });

    it('keeps a closed school year but does not move to one', async () => {
      signInAs('faculty');
      const edit = (path: string, schoolYearId: string) =>
        call('PUT', path, { ...VALUES, schoolYearId });
      expect((await edit(OWN_CLOSED_YEAR, 'school-year-02')).status).toBe(200);
      await expectError(edit(OWN_CLOSED_YEAR, 'school-year-01'), 422, 'validation-failed', [
        'schoolYearId',
      ]);
      await expectError(edit(OWN, 'school-year-02'), 422, 'validation-failed', ['schoolYearId']);
    });

    it('still shows a subject that only a past version used after it is deleted', async () => {
      signInAs('admin');
      for (const { id, schoolYearId, subjectId } of [...db.syllabi]) {
        if (subjectId === 'subject-10') {
          await call('PUT', `/syllabi/${id}`, { ...VALUES, schoolYearId });
        }
      }
      expect((await call('DELETE', '/subjects/subject-10')).status).toBe(204);
      const { body } = await call<SyllabusVersion[]>('GET', '/syllabi/syllabus-30/versions');
      expect(body[0].subject.courseCode).toBe('SM-202');
    });
  });

  describe('changing the status', () => {
    const setStatus = (path: string, status: string) =>
      call<Syllabus>('PUT', `${path}/status`, { status });
    const notificationsOfFaculty = async () => {
      signInAs('faculty');
      return (await call<AppNotification[]>('GET', '/notifications')).body;
    };

    it('notifies the author and keeps the version', async () => {
      const before = await notificationsOfFaculty();
      signInAs('chair');
      const { status, body } = await setStatus(OWN, 'approved');
      expect(status).toBe(200);
      expect(body).toMatchObject({ status: 'approved', version: 3 });

      const after = await notificationsOfFaculty();
      expect(after).toHaveLength(before.length + 1);
      expect(after[0]).toMatchObject({
        type: 'syllabus-status-changed',
        syllabusId: 'syllabus-22',
        read: false,
      });
      expect(after[0]).not.toHaveProperty('userId');
    });

    it('does nothing when the status is the same', async () => {
      const before = await notificationsOfFaculty();
      signInAs('chair');
      const { body } = await setStatus(OWN, 'needs-revisions');
      expect(body).toEqual((await call('GET', OWN)).body);
      expect(await notificationsOfFaculty()).toEqual(before);
    });

    it('does not notify authors about their own change', async () => {
      signInAs('chair');
      const count = db.notifications.length;
      expect((await setStatus('/syllabi/syllabus-15', 'needs-review')).status).toBe(200);
      expect(db.notifications).toHaveLength(count);
    });

    it('works across departments for a chair, and rejects an unknown status', async () => {
      signInAs('chair');
      expect((await setStatus('/syllabi/syllabus-19', 'approved')).status).toBe(200);
      await expectError(setStatus(OWN, 'done'), 422, 'validation-failed', ['status']);
    });
  });

  it('deletes a syllabus with its comments, versions and notifications', async () => {
    const related = () =>
      [db.comments, db.versions, db.notifications].map(
        (records) => records.filter(({ syllabusId }) => syllabusId === 'syllabus-22').length,
      );
    const others = () => db.comments.length + db.versions.length + db.notifications.length;
    expect(related()).toEqual([3, 2, 1]);
    const total = others();

    signInAs('faculty');
    expect((await call('DELETE', OWN)).status).toBe(204);
    expect(related()).toEqual([0, 0, 0]);
    expect(others()).toBe(total - 6);
    await expectError(call('GET', OWN), 404, 'not-found');
  });

  describe('comments', () => {
    it('adds a comment for anyone who can read the syllabus, newest first', async () => {
      for (const who of ['admin', 'chair', 'faculty'] as const) {
        signInAs(who);
        const { status, body } = await call<SyllabusComment>('POST', `${OWN}/comments`, {
          body: ` From ${who} `,
        });
        expect(status).toBe(201);
        expect(body).toMatchObject({ syllabusId: 'syllabus-22', body: `From ${who}` });
      }
      const { body } = await call<SyllabusComment[]>('GET', `${OWN}/comments`);
      expect(body).toHaveLength(6);
      expect(body.slice(0, 3).map((comment) => comment.body)).toEqual([
        'From faculty',
        'From chair',
        'From admin',
      ]);
      expect(body[0].author).toEqual({ id: 'user-03', name: 'Sam Torres', department: 'wmad' });
    });

    it('checks access before the body', async () => {
      signInAs('faculty');
      await expectError(call('POST', `${OTHERS}/comments`, {}), 403, 'forbidden');
      for (const body of [' ', 'x'.repeat(2001)]) {
        await expectError(call('POST', `${OWN}/comments`, { body }), 422, 'validation-failed', [
          'body',
        ]);
      }
    });
  });
});
