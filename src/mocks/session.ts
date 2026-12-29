import { Role } from '../app/core/models';
import { db, UserRecord } from './db';
import { forbidden, unauthenticated } from './errors';

/**
 * Stands in for the real server's httpOnly cookie, which a mock cannot set. Nothing outside
 * `src/mocks` may read it.
 */
export const MOCK_SESSION_KEY = 'mock-api:signed-in-user-id';

export function startSession(userId: string): void {
  sessionStorage.setItem(MOCK_SESSION_KEY, userId);
}

export function endSession(): void {
  sessionStorage.removeItem(MOCK_SESSION_KEY);
}

/** An ID left over from before a reload may no longer exist, which counts as signed out. */
export function requireUser(): UserRecord {
  const userId = sessionStorage.getItem(MOCK_SESSION_KEY);
  const user = db.users.find(({ id }) => id === userId);
  if (!user) {
    throw unauthenticated();
  }
  return user;
}

export function requireRole(...roles: Role[]): UserRecord {
  const user = requireUser();
  if (!roles.includes(user.role)) {
    throw forbidden();
  }
  return user;
}
