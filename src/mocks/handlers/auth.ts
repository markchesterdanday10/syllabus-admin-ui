import {
  DEPARTMENTS,
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
  Session,
  SignupRequest,
} from '../../app/core/models';
import { db, newId, timestamp, UserRecord } from '../db';
import { invalidCredentials, tooManyRequests, validationFailed } from '../errors';
import { json, noContent, route } from '../route';
import { toUser } from '../serializers';
import { endSession, requireUser, startSession } from '../session';
import { requireUniqueUser } from '../user-rules';
import {
  email,
  existingPassword,
  LIMITS,
  newPassword,
  oneOf,
  parseBody,
  text,
} from '../validation';

/**
 * The only token `POST /auth/reset-password` accepts, and it never expires. It resets the account
 * that last asked for a reset, or faculty@example.com if none has since the page loaded.
 */
export const MOCK_RESET_TOKEN = 'mock-reset-token';

const MAX_FAILED_LOGINS = 5;

export const authHandlers = [
  route('post', '/auth/login', async ({ readBody }) => {
    const credentials = parseBody<LoginRequest>(await readBody(), {
      email,
      password: existingPassword,
    });
    const failures = db.failedLogins[credentials.email] ?? 0;
    if (failures >= MAX_FAILED_LOGINS) {
      throw tooManyRequests();
    }
    const user = db.users.find((candidate) => candidate.email === credentials.email);
    if (user?.password !== credentials.password) {
      db.failedLogins[credentials.email] = failures + 1;
      throw invalidCredentials();
    }
    db.failedLogins[credentials.email] = 0;
    startSession(user.id);
    return json<Session>({ user: toUser(user) });
  }),

  route('post', '/auth/signup', async ({ readBody }) => {
    const details = parseBody<SignupRequest>(await readBody(), {
      employeeId: text(LIMITS.employeeId),
      name: text(LIMITS.name),
      email,
      department: oneOf(DEPARTMENTS),
      password: newPassword,
    });
    requireUniqueUser(details);
    const user: UserRecord = {
      ...details,
      id: newId(),
      role: 'faculty',
      createdAt: timestamp(),
    };
    db.users.push(user);
    startSession(user.id);
    return json<Session>({ user: toUser(user) }, 201);
  }),

  route('post', '/auth/logout', ({ sessionUserId }) => {
    requireUser(sessionUserId);
    endSession();
    return noContent();
  }),

  route('get', '/auth/session', ({ sessionUserId }) =>
    json<Session>({ user: toUser(requireUser(sessionUserId)) }),
  ),

  route('post', '/auth/forgot-password', async ({ readBody }) => {
    const request = parseBody<ForgotPasswordRequest>(await readBody(), { email });
    const user = db.users.find((candidate) => candidate.email === request.email);
    if (user) {
      db.passwordResetUserId = user.id;
    }
    return noContent();
  }),

  route('post', '/auth/reset-password', async ({ readBody }) => {
    const request = parseBody<ResetPasswordRequest>(await readBody(), {
      token: existingPassword,
      password: newPassword,
    });
    const user = db.users.find(({ id }) => id === db.passwordResetUserId);
    if (request.token !== MOCK_RESET_TOKEN || !user) {
      throw validationFailed({ token: 'This reset link is not valid or has expired.' });
    }
    user.password = request.password;
    return noContent();
  }),
];
