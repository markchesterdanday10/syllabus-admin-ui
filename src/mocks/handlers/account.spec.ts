import { Page, Syllabus, SyllabusComment, User } from '../../app/core/models';
import { db } from '../db';
import { SEED_PASSWORD } from '../seed';
import { call, expectError, signInAs, useMockApi } from '../testing';

describe('account handlers', () => {
  useMockApi();

  it('updates only the supplied profile fields and ignores a role', async () => {
    signInAs('faculty');
    const { status, body } = await call<User>('PATCH', '/account', {
      name: ' Sam T. ',
      role: 'administrator',
    });
    expect(status).toBe(200);
    expect(body).toMatchObject({ name: 'Sam T.', role: 'faculty', employeeId: 'EMP-0003' });
  });

  it('validates the profile, and needs at least one known field', async () => {
    signInAs('faculty');
    await expectError(call('PATCH', '/account', { role: 'faculty' }), 422, 'validation-failed');
    await expectError(
      call('PATCH', '/account', { name: ' ', department: null }),
      422,
      'validation-failed',
      ['name', 'department'],
    );
  });

  it("refuses another account's employee ID but accepts the current one", async () => {
    signInAs('faculty');
    await expectError(call('PATCH', '/account', { employeeId: 'EMP-0001' }), 409, 'conflict', [
      'employeeId',
    ]);
    expect((await call('PATCH', '/account', { employeeId: 'EMP-0003' })).status).toBe(200);
  });

  it('lets everyone but an area chair change their own department', async () => {
    const move = () => call<User>('PATCH', '/account', { department: 'business-analytics' });
    signInAs('faculty');
    expect((await move()).body.department).toBe('business-analytics');

    signInAs('chair');
    await expectError(move(), 403, 'forbidden');
    const { status, body } = await call<User>('PATCH', '/account', {
      name: 'Morgan L.',
      department: 'wmad',
    });
    expect(status).toBe(200);
    expect(body).toMatchObject({ name: 'Morgan L.', department: 'wmad' });
  });

  it('changes the email, checking the password before duplicates', async () => {
    signInAs('faculty');
    const change = (email: string, currentPassword: string) =>
      call<User>('PUT', '/account/email', { email, currentPassword });

    await expectError(change('admin@example.com', 'wrong'), 422, 'validation-failed', [
      'currentPassword',
    ]);
    await expectError(change('nope', ''), 422, 'validation-failed', ['email', 'currentPassword']);
    await expectError(change('Admin@example.com', SEED_PASSWORD), 409, 'conflict', ['email']);
    const { status, body } = await change('Sam@Example.com', SEED_PASSWORD);
    expect(status).toBe(200);
    expect(body.email).toBe('sam@example.com');
  });

  it('changes the password', async () => {
    signInAs('faculty');
    const change = (currentPassword: string, newPassword: string) =>
      call('PUT', '/account/password', { currentPassword, newPassword });

    await expectError(change('wrong', 'new-password'), 422, 'validation-failed', [
      'currentPassword',
    ]);
    await expectError(change(SEED_PASSWORD, 'short'), 422, 'validation-failed', ['newPassword']);
    expect((await change(SEED_PASSWORD, 'new-password')).status).toBe(204);
    await expectError(change(SEED_PASSWORD, 'other-password'), 422, 'validation-failed', [
      'currentPassword',
    ]);
  });

  it('deletes the account and ends the session, but keeps its syllabi and comments', async () => {
    signInAs('faculty');
    await expectError(
      call('DELETE', '/account', { currentPassword: 'wrong' }),
      422,
      'validation-failed',
      ['currentPassword'],
    );
    expect((await call('DELETE', '/account', { currentPassword: SEED_PASSWORD })).status).toBe(204);
    await expectError(call('GET', '/auth/session'), 401, 'unauthenticated');

    signInAs('admin');
    await expectError(call('GET', '/users/user-03'), 404, 'not-found');
    const author = { id: 'user-03', name: 'Sam Torres', department: 'wmad' };
    const syllabi = await call<Page<Syllabus>>('GET', '/syllabi?authorId=user-03');
    expect(syllabi.body.total).toBe(11);
    expect(syllabi.body.items[0].author).toEqual(author);
    const comments = await call<SyllabusComment[]>('GET', '/syllabi/syllabus-11/comments');
    expect(comments.body[0].author).toEqual(author);

    // There is nobody left to notify.
    await call('PUT', '/syllabi/syllabus-11/status', { status: 'approved' });
    expect(db.notifications.filter(({ userId }) => userId === 'user-03')).toEqual([]);
  });

  it('does not let the last administrator delete their account', async () => {
    const remove = (currentPassword = SEED_PASSWORD) =>
      call('DELETE', '/account', { currentPassword });

    signInAs({ id: 'user-04' });
    expect((await remove()).status).toBe(204);
    signInAs('admin');
    await expectError(remove('wrong'), 422, 'validation-failed', ['currentPassword']);
    await expectError(remove(), 409, 'conflict');
    expect((await call('GET', '/auth/session')).status).toBe(200);
  });
});
