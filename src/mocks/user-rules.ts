import { User } from '../app/core/models';
import { db } from './db';
import { conflict } from './errors';

/** Throws one 409 that names every value another account already uses. */
export function requireUniqueUser(
  values: Partial<Pick<User, 'email' | 'employeeId'>>,
  exceptUserId?: string,
): void {
  const others = db.users.filter(({ id }) => id !== exceptUserId);
  const errors: Record<string, string> = {};
  if (others.some(({ email }) => email === values.email)) {
    errors['email'] = 'This email is already in use.';
  }
  if (others.some(({ employeeId }) => employeeId === values.employeeId)) {
    errors['employeeId'] = 'This employee ID is already in use.';
  }
  if (Object.keys(errors).length > 0) {
    throw conflict('Another account already uses these details.', errors);
  }
}

export function isLastAdministrator(user: User): boolean {
  return (
    user.role === 'administrator' &&
    db.users.filter(({ role }) => role === 'administrator').length === 1
  );
}
