import { Role } from '../models';

/** Roles that review syllabi. Faculty only work with their own files and account. */
export const REVIEWER_ROLES: readonly Role[] = ['administrator', 'area-chair'];

/** Where a user lands after logging in, or when they open a page their role cannot use. */
export function homePath(role: Role): string {
  return REVIEWER_ROLES.includes(role) ? '/dashboard' : '/my-files';
}
