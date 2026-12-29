import { Page, SchoolYear } from '../../app/core/models';
import { call, expectError, signInAs, useMockApi } from '../testing';

const VALUES = { startDate: '2030-08-01', endDate: '2031-05-30', status: 'open' };

describe('school year handlers', () => {
  useMockApi();

  it('lets any signed-in user read school years, newest first', async () => {
    signInAs('faculty');
    const { body } = await call<Page<SchoolYear>>('GET', '/school-years');
    expect(body.items.map(({ title }) => title)).toEqual([
      'SY 2027-2028',
      'SY 2026-2027',
      'SY 2025-2026',
      'SY 2024-2025',
    ]);
    expect((await call<Page<SchoolYear>>('GET', '/school-years?status=closed')).body.total).toBe(2);
    expect((await call('GET', '/school-years/school-year-01')).status).toBe(200);
    await expectError(call('GET', '/school-years/nope'), 404, 'not-found');
  });

  it('creates and replaces a school year, making the title from the dates', async () => {
    signInAs('admin');
    const created = await call<SchoolYear>('POST', '/school-years', { ...VALUES, title: 'Mine' });
    expect(created.status).toBe(201);
    expect(created.body.title).toBe('SY 2030-2031');
    const replaced = await call<SchoolYear>('PUT', `/school-years/${created.body.id}`, {
      startDate: '2031-08-01',
      endDate: '2032-05-30',
      status: 'closed',
    });
    expect(replaced.status).toBe(200);
    expect(replaced.body).toMatchObject({ title: 'SY 2031-2032', status: 'closed' });
  });

  it('validates dates and status', async () => {
    signInAs('admin');
    const create = (changes: object) => call('POST', '/school-years', { ...VALUES, ...changes });
    await expectError(call('POST', '/school-years', {}), 422, 'validation-failed', [
      'startDate',
      'endDate',
      'status',
    ]);
    for (const startDate of ['2030-02-30', '2030-13-01', '08/01/2030', '2030-08-01T00:00:00Z']) {
      await expectError(create({ startDate }), 422, 'validation-failed', ['startDate']);
    }
    for (const endDate of ['2030-08-01', '2029-05-30']) {
      await expectError(create({ endDate }), 422, 'validation-failed', ['endDate']);
    }
  });

  it('refuses a duplicate title', async () => {
    signInAs('admin');
    const body = { startDate: '2026-09-01', endDate: '2027-06-30', status: 'open' };
    await expectError(call('POST', '/school-years', body), 409, 'conflict', ['startDate']);
    await expectError(call('PUT', '/school-years/school-year-04', body), 409, 'conflict', [
      'startDate',
    ]);
    expect((await call('PUT', '/school-years/school-year-03', body)).status).toBe(200);
  });

  it('deletes a school year only when no syllabus uses it', async () => {
    signInAs('admin');
    await expectError(call('DELETE', '/school-years/school-year-01'), 409, 'conflict');
    expect((await call('DELETE', '/school-years/school-year-04')).status).toBe(204);
    await expectError(call('GET', '/school-years/school-year-04'), 404, 'not-found');
  });
});
