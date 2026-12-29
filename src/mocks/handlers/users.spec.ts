import { Page, Syllabus, User } from '../../app/core/models';
import { call, expectError, signInAs, useMockApi } from '../testing';

const listUsers = async (query = '') =>
  (await call<Page<User>>('GET', `/users?pageSize=100${query}`)).body;

describe('user handlers', () => {
  useMockApi();

  it('gives an administrator every user, by name', async () => {
    signInAs('admin');
    const { items, total } = await listUsers();
    expect(total).toBe(15);
    expect(items[0].name).toBe('Alex Rivera');
    const names = items.map(({ name }) => name);
    expect(names).toEqual([...names].sort());
  });

  it('filters and searches users', async () => {
    signInAs('admin');
    expect((await listUsers('&department=business-analytics')).total).toBe(5);
    expect((await listUsers('&role=area-chair')).total).toBe(3);
    expect((await listUsers('&role=area-chair&department=wmad')).items[0].name).toBe('Morgan Lee');
    expect((await listUsers('&search=torres')).total).toBe(1);
    expect((await listUsers('&search=priya.nair@')).total).toBe(1);
    expect((await listUsers('&search=emp-0007')).items[0].name).toBe('Taylor Quinn');
  });

  it('gives a chair only their own department, and an empty page for another', async () => {
    signInAs('chair');
    const { items, total } = await listUsers();
    expect(total).toBe(5);
    expect(new Set(items.map(({ department }) => department))).toEqual(new Set(['wmad']));
    expect(await listUsers('&department=service-management')).toMatchObject({
      items: [],
      total: 0,
    });
  });

  it('lets a chair open users and their syllabi in their own department only', async () => {
    signInAs('chair');
    expect((await call<User>('GET', '/users/user-03')).body.name).toBe('Sam Torres');
    expect((await call('GET', '/users/user-03/syllabi')).status).toBe(200);
    await expectError(call('GET', '/users/user-09'), 403, 'forbidden');
    await expectError(call('GET', '/users/user-09/syllabi?page=0'), 403, 'forbidden');
    await expectError(call('GET', '/users/nope'), 404, 'not-found');
  });

  it("lists one user's syllabi with the usual filters", async () => {
    signInAs('admin');
    const list = async (query: string) =>
      (await call<Page<Syllabus>>('GET', `/users/user-03/syllabi${query}`)).body;

    const all = await list('?authorId=user-07');
    expect(all.total).toBe(11);
    expect(all.items.every(({ author }) => author.id === 'user-03')).toBe(true);
    expect((await list('?status=needs-revisions')).total).toBe(2);
    await expectError(call('GET', '/users/user-03/syllabi?sort=nope'), 422, 'validation-failed', [
      'sort',
    ]);
  });

  it('lets an administrator change a user', async () => {
    signInAs('admin');
    const { status, body } = await call<User>('PATCH', '/users/user-03', {
      role: 'area-chair',
      department: 'service-management',
      email: 'ignored@example.com',
    });
    expect(status).toBe(200);
    expect(body).toMatchObject({
      role: 'area-chair',
      department: 'service-management',
      email: 'faculty@example.com',
    });
  });

  it('validates changes, then checks for conflicts', async () => {
    signInAs('admin');
    await expectError(call('PATCH', '/users/user-03', {}), 422, 'validation-failed');
    await expectError(
      call('PATCH', '/users/user-03', { role: 'boss', employeeId: 'EMP-0001' }),
      422,
      'validation-failed',
      ['role'],
    );
    await expectError(
      call('PATCH', '/users/user-03', { employeeId: 'EMP-0001' }),
      409,
      'conflict',
      ['employeeId'],
    );
  });

  it('does not demote the last administrator', async () => {
    signInAs('admin');
    expect((await call('PATCH', '/users/user-04', { role: 'faculty' })).status).toBe(200);
    await expectError(call('PATCH', '/users/user-01', { role: 'faculty' }), 409, 'conflict', [
      'role',
    ]);
    expect(
      (await call('PATCH', '/users/user-01', { role: 'administrator', name: 'Alex' })).status,
    ).toBe(200);
  });
});
