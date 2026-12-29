import { REVIEWER_ROLES } from '../core/auth/access';
import { Role } from '../core/models';

export interface NavItem {
  path: string;
  label: string;
  /** Material Symbols name. */
  icon: string;
  /** Who sees the link. Everyone when left out. */
  roles?: readonly Role[];
}

const NAV_ITEMS: readonly NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard', roles: REVIEWER_ROLES },
  { path: '/syllabi', label: 'Syllabi', icon: 'description', roles: REVIEWER_ROLES },
  { path: '/school-years', label: 'School years', icon: 'calendar_month', roles: REVIEWER_ROLES },
  { path: '/subjects', label: 'Subjects', icon: 'menu_book', roles: REVIEWER_ROLES },
  { path: '/faculty', label: 'Faculty', icon: 'group', roles: REVIEWER_ROLES },
  { path: '/my-files', label: 'My files', icon: 'folder' },
  { path: '/account', label: 'Account', icon: 'account_circle' },
];

export function navItemsFor(role: Role): NavItem[] {
  return NAV_ITEMS.filter(({ roles }) => !roles || roles.includes(role));
}
