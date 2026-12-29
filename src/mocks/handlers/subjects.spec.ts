import { Subject } from '../../app/core/models';
import { call, expectError, signInAs, useMockApi } from '../testing';

const VALUES = {
  courseCode: ' NEW-100 ',
  title: ' New Subject ',
  description: ' About it. ',
  creditUnits: 1.5,
};

describe('subject handlers', () => {
  useMockApi();

  it('lets any signed-in user read subjects', async () => {
    signInAs('faculty');
    expect((await call('GET', '/subjects')).status).toBe(200);
    expect((await call<Subject>('GET', '/subjects/subject-01')).body.courseCode).toBe('WMAD-101');
    await expectError(call('GET', '/subjects/nope'), 404, 'not-found');
  });

  it('creates and replaces a subject with trimmed values', async () => {
    signInAs('admin');
    const created = await call<Subject>('POST', '/subjects', VALUES);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      courseCode: 'NEW-100',
      title: 'New Subject',
      description: 'About it.',
      creditUnits: 1.5,
    });
    const path = `/subjects/${created.body.id}`;
    const replaced = await call<Subject>('PUT', path, { ...VALUES, courseCode: 'new-100' });
    expect(replaced.status).toBe(200);
    expect(replaced.body.courseCode).toBe('new-100');
    expect(replaced.body.updatedAt > created.body.updatedAt).toBe(true);
    expect((await call('GET', path)).body).toEqual(replaced.body);
  });

  it('validates every field', async () => {
    signInAs('admin');
    await expectError(call('POST', '/subjects', {}), 422, 'validation-failed', [
      'courseCode',
      'title',
      'description',
      'creditUnits',
    ]);
    await expectError(
      call('PUT', '/subjects/subject-01', {
        courseCode: 'x'.repeat(21),
        title: 'x'.repeat(201),
        description: 'x'.repeat(5001),
        creditUnits: 12.5,
      }),
      422,
      'validation-failed',
      ['courseCode', 'title', 'description', 'creditUnits'],
    );
    for (const creditUnits of [0, -1, 1.25, '3', null]) {
      await expectError(
        call('POST', '/subjects', { ...VALUES, creditUnits }),
        422,
        'validation-failed',
        ['creditUnits'],
      );
    }
  });

  it('refuses a course code already in use, ignoring case', async () => {
    signInAs('admin');
    const body = { ...VALUES, courseCode: 'wmad-101' };
    await expectError(call('POST', '/subjects', body), 409, 'conflict', ['courseCode']);
    await expectError(call('PUT', '/subjects/subject-02', body), 409, 'conflict', ['courseCode']);
    expect((await call('PUT', '/subjects/subject-01', body)).status).toBe(200);
  });

  it('deletes a subject only when no syllabus uses it', async () => {
    signInAs('admin');
    await expectError(call('DELETE', '/subjects/subject-01'), 409, 'conflict');
    expect((await call('DELETE', '/subjects/subject-12')).status).toBe(204);
    await expectError(call('GET', '/subjects/subject-12'), 404, 'not-found');
  });
});
