import { REVIEWER_ROLES } from '../../shared/constant/role.constant';
import { Role } from '../models';

/** Where a user lands after logging in, or when they open a page their role cannot use. */
export function homePath(role: Role): string {
  return REVIEWER_ROLES.includes(role) ? '/dashboard' : '/my-files';
}
