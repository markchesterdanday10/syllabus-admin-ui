import {
  ChangeEmailRequest,
  ChangePasswordRequest,
  DeleteAccountRequest,
  DEPARTMENTS,
  UpdateProfileRequest,
  User,
} from '../../app/core/models';
import { db, UserRecord } from '../db';
import { conflict, forbidden, validationFailed } from '../errors';
import { json, noContent, route } from '../route';
import { toUser, toUserSummary } from '../serializers';
import { endSession, requireUser } from '../session';
import { isLastAdministrator, requireUniqueUser } from '../user-rules';
import {
  email,
  existingPassword,
  LIMITS,
  newPassword,
  oneOf,
  parseBody,
  parsePatch,
  text,
} from '../validation';

export const accountHandlers = [
  route('patch', '/account', async ({ readBody, sessionUserId }) => {
    const user = requireUser(sessionUserId);
    const changes = parsePatch<UpdateProfileRequest>(await readBody(), {
      employeeId: text(LIMITS.employeeId),
      name: text(LIMITS.name),
      department: oneOf(DEPARTMENTS),
    });
    // The department decides which users an area chair can see.
    if (user.role === 'area-chair' && (changes.department ?? user.department) !== user.department) {
      throw forbidden();
    }
    requireUniqueUser(changes, user.id);
    Object.assign(user, changes);
    return json<User>(toUser(user));
  }),

  route('put', '/account/email', async ({ readBody, sessionUserId }) => {
    const user = requireUser(sessionUserId);
    const request = parseBody<ChangeEmailRequest>(await readBody(), {
      email,
      currentPassword: existingPassword,
    });
    requireCurrentPassword(user, request.currentPassword);
    requireUniqueUser({ email: request.email }, user.id);
    user.email = request.email;
    return json<User>(toUser(user));
  }),

  route('put', '/account/password', async ({ readBody, sessionUserId }) => {
    const user = requireUser(sessionUserId);
    const request = parseBody<ChangePasswordRequest>(await readBody(), {
      currentPassword: existingPassword,
      newPassword,
    });
    requireCurrentPassword(user, request.currentPassword);
    user.password = request.newPassword;
    return noContent();
  }),

  route('delete', '/account', async ({ readBody, sessionUserId }) => {
    const user = requireUser(sessionUserId);
    const request = parseBody<DeleteAccountRequest>(await readBody(), {
      currentPassword: existingPassword,
    });
    requireCurrentPassword(user, request.currentPassword);
    if (isLastAdministrator(user)) {
      throw conflict('The last administrator cannot delete their account.');
    }
    db.users = db.users.filter(({ id }) => id !== user.id);
    db.notifications = db.notifications.filter(({ userId }) => userId !== user.id);
    db.formerUsers.push(toUserSummary(user));
    endSession();
    return noContent();
  }),
];

function requireCurrentPassword(user: UserRecord, password: string): void {
  if (user.password !== password) {
    throw validationFailed({ currentPassword: 'This password is not correct.' });
  }
}
