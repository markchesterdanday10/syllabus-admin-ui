import { Page, Session, Subject, User } from '../app/core/models';
import { db } from './db';
import { call, expectError, signInAs, useMockApi } from './testing';

describe('mock API', () => {
  useMockApi();

  it('answers 401 on every signed-in endpoint without a session, before any other check', async () => {
    const endpoints = [
      ['POST', '/auth/logout'],
      ['GET', '/auth/session'],
      ['PATCH', '/account'],
      ['PUT', '/account/email'],
      ['PUT', '/account/password'],
      ['DELETE', '/account'],
      ['GET', '/users?sort=nope'],
      ['GET', '/users/nope'],
      ['PATCH', '/users/nope'],
      ['GET', '/users/nope/syllabi'],
      ['GET', '/subjects?page=0'],
      ['POST', '/subjects'],
      ['GET', '/subjects/nope'],
      ['PUT', '/subjects/nope'],
      ['DELETE', '/subjects/nope'],
      ['GET', '/school-years?page=0'],
      ['POST', '/school-years'],
      ['GET', '/school-years/nope'],
      ['PUT', '/school-years/nope'],
      ['DELETE', '/school-years/nope'],
      ['GET', '/syllabi?page=0'],
      ['POST', '/syllabi'],
      ['GET', '/syllabi/nope'],
      ['PUT', '/syllabi/nope'],
      ['DELETE', '/syllabi/nope'],
      ['PUT', '/syllabi/nope/status'],
      ['GET', '/syllabi/nope/versions'],
      ['GET', '/syllabi/nope/comments'],
      ['POST', '/syllabi/nope/comments'],
      ['GET', '/notifications'],
      ['POST', '/notifications/read-all'],
      ['POST', '/notifications/nope/read'],
      ['GET', '/dashboard'],
    ];
    for (const [method, path] of endpoints) {
      await expectError(call(method, path), 401, 'unauthenticated');
    }
  });

  it('answers 403 for a role that is never allowed, before 404 and 422', async () => {
    const adminOnly = [
      ['PATCH', '/users/nope'],
      ['POST', '/subjects'],
      ['PUT', '/subjects/nope'],
      ['DELETE', '/subjects/nope'],
      ['POST', '/school-years'],
      ['PUT', '/school-years/nope'],
      ['DELETE', '/school-years/nope'],
    ];
    const adminAndChair = [
      ['GET', '/users?sort=nope'],
      ['GET', '/users/nope'],
      ['GET', '/users/nope/syllabi'],
      ['PUT', '/syllabi/nope/status'],
      ['GET', '/dashboard'],
    ];
    signInAs('faculty');
    for (const [method, path] of [...adminOnly, ...adminAndChair]) {
      await expectError(call(method, path), 403, 'forbidden');
    }
    signInAs('chair');
    for (const [method, path] of adminOnly) {
      await expectError(call(method, path), 403, 'forbidden');
    }
  });

  it('answers 404 before validating the body', async () => {
    signInAs('admin');
    for (const [method, path] of [
      ['PATCH', '/users/nope'],
      ['PUT', '/subjects/nope'],
      ['PUT', '/school-years/nope'],
      ['PUT', '/syllabi/nope'],
      ['PUT', '/syllabi/nope/status'],
      ['POST', '/syllabi/nope/comments'],
    ]) {
      await expectError(call(method, path, {}), 404, 'not-found');
    }
    await expectError(call('GET', '/users/nope/syllabi?page=0'), 404, 'not-found');
  });

  it('answers 422 when the body is missing or not a JSON object', async () => {
    signInAs('admin');
    await expectError(call('POST', '/subjects'), 422, 'validation-failed');
    await expectError(call('POST', '/subjects', ['a']), 422, 'validation-failed');
  });

  it('treats a session for an account that no longer exists as signed out', async () => {
    signInAs({ id: 'left-over-from-before-a-reload' });
    await expectError(call('GET', '/auth/session'), 401, 'unauthenticated');
  });

  it('answers 500 with an error body when a handler throws', async () => {
    const log = vi.spyOn(console, 'error').mockReturnValue(undefined);
    signInAs('admin');
    db.syllabi[0].subjectId = 'missing';
    await expectError(call('GET', '/syllabi'), 500, 'internal-error');
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('fails an /api request that has no handler', async () => {
    const log = vi.spyOn(console, 'error').mockReturnValue(undefined);
    expect((await call('GET', '/nope')).status).toBe(500);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('/api/nope'));
    log.mockRestore();
  });

  it('lets requests outside /api through without a message', async () => {
    const logs = [vi.spyOn(console, 'error'), vi.spyOn(console, 'warn')];
    // fetch refuses port 1 at once, so a rejection means the mock did not answer.
    await expect(fetch('http://localhost:1/main.js')).rejects.toThrow();
    for (const log of logs) {
      expect(log).not.toHaveBeenCalled();
      log.mockRestore();
    }
  });

  it('never returns a password', async () => {
    const responses = [
      await call<Session>('POST', '/auth/login', {
        email: 'admin@example.com',
        password: 'password123',
      }),
      await call<Session>('GET', '/auth/session'),
      await call<Page<User>>('GET', '/users?pageSize=100'),
      await call<User>('GET', '/users/user-03'),
      await call<User>('PATCH', '/users/user-03', { name: 'Sam T.' }),
      await call<User>('PATCH', '/account', { name: 'Alex R.' }),
    ];
    for (const { status, body } of responses) {
      expect(status).toBe(200);
      expect(JSON.stringify(body)).not.toContain('password');
    }
  });

  describe('lists', () => {
    beforeEach(() => signInAs('admin'));

    const list = async (query: string) =>
      (await call<Page<Subject>>('GET', `/subjects${query}`)).body;
    const codes = async (query: string) =>
      (await list(query)).items.map(({ courseCode }) => courseCode);

    it('returns the first 10 records by default', async () => {
      const page = await list('');
      expect(page).toMatchObject({ total: 12, page: 1, pageSize: 10 });
      expect(page.items).toHaveLength(10);
    });

    it('pages without overlap, and returns an empty page past the end', async () => {
      const first = await codes('?pageSize=5');
      const second = await codes('?pageSize=5&page=2');
      const third = await codes('?pageSize=5&page=3');
      expect([first.length, second.length, third.length]).toEqual([5, 5, 2]);
      expect(new Set([...first, ...second, ...third]).size).toBe(12);
      expect(await list('?pageSize=5&page=4')).toEqual({
        items: [],
        total: 12,
        page: 4,
        pageSize: 5,
      });
    });

    it('sorts both ways, and numbers as numbers', async () => {
      expect((await codes('?sort=courseCode&direction=desc'))[0]).toBe('WMAD-301');
      expect((await codes('?sort=creditUnits&direction=desc'))[0]).toBe('SM-301');
      expect((await codes('?sort=creditUnits&direction=asc'))[0]).toBe('SM-202');
    });

    it("uses the default sort's direction for every sort", async () => {
      expect((await codes('?sort=creditUnits'))[0]).toBe('SM-202');
      const { body } = await call<Page<{ title: string }>>('GET', '/school-years?sort=title');
      expect(body.items[0].title).toBe('SY 2027-2028');
    });

    it('searches for part of a value, ignoring case and outer spaces', async () => {
      expect(await codes('?search=%20wmad-2%20')).toEqual(['WMAD-201', 'WMAD-202']);
      expect(await codes('?search=VISUAL')).toEqual(['BA-201']);
      expect(await codes('?search=')).toHaveLength(10);
    });

    it('rejects bad paging, sort, direction and filter values together', async () => {
      await expectError(
        call('GET', '/users?page=0&pageSize=101&sort=password&direction=up&role=boss'),
        422,
        'validation-failed',
        ['page', 'pageSize', 'sort', 'direction', 'role'],
      );
      for (const query of ['page=1.5', 'page=-1', 'page=x', 'page=']) {
        await expectError(call('GET', `/users?${query}`), 422, 'validation-failed', ['page']);
      }
      await expectError(call('GET', '/users?sort=constructor'), 422, 'validation-failed', ['sort']);
      await expectError(call('GET', '/users?pageSize=0'), 422, 'validation-failed', ['pageSize']);
    });
  });
});
