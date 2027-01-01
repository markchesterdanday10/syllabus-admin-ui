import { Role } from '../app/core/models';
import { db, UserRecord } from './db';
import { forbidden, unauthenticated } from './errors';

/**
 * Named like the real server's session cookie, and holds the user's ID. Scripts can read this one,
 * because a mock cannot set an httpOnly cookie. Nothing outside `src/mocks` may do so.
 */
export const SESSION_COOKIE = 'sid';

/** Works in the browser only. The server renders pages, which never starts or ends a session. */
export function startSession(userId: string): void {
  document.cookie = `${SESSION_COOKIE}=${userId}; path=/; SameSite=Lax`;
}

export function endSession(): void {
  document.cookie = `${SESSION_COOKIE}=; path=/; SameSite=Lax; max-age=0`;
}

/** An ID left over from before a reload may no longer exist, which counts as signed out. */
export function requireUser(sessionUserId: string | undefined): UserRecord {
  const user = db.users.find(({ id }) => id === sessionUserId);
  if (!user) {
    throw unauthenticated();
  }
  return user;
}

export function requireRole(sessionUserId: string | undefined, ...roles: Role[]): UserRecord {
  const user = requireUser(sessionUserId);
  if (!roles.includes(user.role)) {
    throw forbidden();
  }
  return user;
}
