import { Session } from '../../app/core/models';
import { SEED_PASSWORD } from '../seed';
import { call, expectError, signInAs, useMockApi } from '../testing';
import { MOCK_RESET_TOKEN } from './auth';

const NEW_ACCOUNT = {
  employeeId: ' EMP-9000 ',
  name: ' New Person ',
  email: ' New.Person@Example.com ',
  department: 'wmad',
  password: ' spaced password ',
};

const login = (email: string, password = SEED_PASSWORD) =>
  call<Session>('POST', '/auth/login', { email, password });

describe('auth handlers', () => {
  useMockApi();

  it.each([
    ['admin@example.com', 'administrator'],
    ['chair@example.com', 'area-chair'],
    ['faculty@example.com', 'faculty'],
  ])('signs in %s as %s and keeps the session', async (email, role) => {
    const { status, body } = await login(email.toUpperCase());
    expect(status).toBe(200);
    expect(body.user).toMatchObject({ email, role });
    expect((await call<Session>('GET', '/auth/session')).body).toEqual(body);
  });

  it('answers the same for an unknown email and a wrong password', async () => {
    await expectError(login('nobody@example.com'), 401, 'invalid-credentials');
    await expectError(login('admin@example.com', 'short'), 401, 'invalid-credentials');
    await expectError(login('nope', ''), 422, 'validation-failed', ['email', 'password']);
  });

  it('refuses more attempts for one email after five wrong passwords in a row', async () => {
    const fail = () => expectError(login('chair@example.com', 'wrong'), 401, 'invalid-credentials');
    for (let attempt = 1; attempt <= 4; attempt++) {
      await fail();
    }
    expect((await login('chair@example.com')).status).toBe(200);

    for (let attempt = 1; attempt <= 5; attempt++) {
      await fail();
    }
    await expectError(login('Chair@example.com'), 429, 'too-many-requests');
    expect((await login('faculty@example.com')).status).toBe(200);
  });

  it('signs out', async () => {
    signInAs('faculty');
    expect((await call('POST', '/auth/logout')).status).toBe(204);
    await expectError(call('GET', '/auth/session'), 401, 'unauthenticated');
  });

  it('signs up as faculty whatever role is sent, and signs in', async () => {
    const { status, body } = await call<Session>('POST', '/auth/signup', {
      ...NEW_ACCOUNT,
      role: 'administrator',
    });
    expect(status).toBe(201);
    expect(body.user).toMatchObject({
      employeeId: 'EMP-9000',
      name: 'New Person',
      email: 'new.person@example.com',
      role: 'faculty',
    });
    expect((await call<Session>('GET', '/auth/session')).body).toEqual(body);
    // Passwords are not trimmed.
    expect((await login('new.person@example.com', NEW_ACCOUNT.password)).status).toBe(200);
    await expectError(
      login('new.person@example.com', NEW_ACCOUNT.password.trim()),
      401,
      'invalid-credentials',
    );
  });

  it('validates signup before looking for duplicates', async () => {
    await expectError(call('POST', '/auth/signup', {}), 422, 'validation-failed', [
      'employeeId',
      'name',
      'email',
      'department',
      'password',
    ]);
    await expectError(
      call('POST', '/auth/signup', {
        employeeId: 'x'.repeat(41),
        name: 'x'.repeat(121),
        email: 'admin@example.com',
        department: 'physics',
        password: 'x'.repeat(129),
      }),
      422,
      'validation-failed',
      ['employeeId', 'name', 'department', 'password'],
    );
    await expectError(
      call('POST', '/auth/signup', { ...NEW_ACCOUNT, password: 'x'.repeat(7) }),
      422,
      'validation-failed',
      ['password'],
    );
  });

  it('refuses an email that is too long to be real', async () => {
    const email = `${'x'.repeat(250)}@example.com`;
    await expectError(
      call('POST', '/auth/signup', { ...NEW_ACCOUNT, email }),
      422,
      'validation-failed',
      ['email'],
    );
  });

  it('reports every duplicate signup value in one 409', async () => {
    await expectError(
      call('POST', '/auth/signup', {
        ...NEW_ACCOUNT,
        email: 'ADMIN@example.com',
        employeeId: 'EMP-0002',
      }),
      409,
      'conflict',
      ['email', 'employeeId'],
    );
  });

  it('answers forgot-password the same whether or not the email exists', async () => {
    for (const email of ['chair@example.com', 'nobody@example.com']) {
      expect(await call('POST', '/auth/forgot-password', { email })).toEqual({
        status: 204,
        body: undefined,
      });
    }
    await expectError(
      call('POST', '/auth/forgot-password', { email: 'nope' }),
      422,
      'validation-failed',
      ['email'],
    );
  });

  it('resets the password of the account that asked, or of the seeded faculty account', async () => {
    const reset = (password: string) =>
      call('POST', '/auth/reset-password', { token: MOCK_RESET_TOKEN, password });

    expect((await reset('new-password-1')).status).toBe(204);
    expect((await login('faculty@example.com', 'new-password-1')).status).toBe(200);

    await call('POST', '/auth/forgot-password', { email: 'chair@example.com' });
    expect((await reset('new-password-2')).status).toBe(204);
    expect((await login('chair@example.com', 'new-password-2')).status).toBe(200);
    await expectError(login('chair@example.com'), 401, 'invalid-credentials');
  });

  it('rejects a bad reset token and a short password', async () => {
    await expectError(
      call('POST', '/auth/reset-password', { token: 'expired', password: 'new-password' }),
      422,
      'validation-failed',
      ['token'],
    );
    await expectError(
      call('POST', '/auth/reset-password', { token: MOCK_RESET_TOKEN, password: 'short' }),
      422,
      'validation-failed',
      ['password'],
    );
  });
});
