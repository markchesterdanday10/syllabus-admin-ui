import { REVIEWER_ROLES } from '../core/auth/access';
import { Role } from '../core/models';

export interface NavItem {
  path: string;
  label: string;
  /** Name of a Lucide icon, which the sidebar has to provide. */
  icon: string;
  /** Who sees the link. Everyone when left out. */
  roles?: readonly Role[];
}

const NAV_ITEMS: readonly NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', icon: 'lucideLayoutDashboard', roles: REVIEWER_ROLES },
  { path: '/syllabi', label: 'Syllabi', icon: 'lucideFileText', roles: REVIEWER_ROLES },
  {
    path: '/school-years',
    label: 'School years',
    icon: 'lucideCalendarDays',
    roles: REVIEWER_ROLES,
  },
  { path: '/subjects', label: 'Subjects', icon: 'lucideBookOpen', roles: REVIEWER_ROLES },
  { path: '/faculty', label: 'Faculty', icon: 'lucideUsers', roles: REVIEWER_ROLES },
  { path: '/my-files', label: 'My files', icon: 'lucideFolder' },
  { path: '/account', label: 'Account', icon: 'lucideCircleUser' },
];

export function navItemsFor(role: Role): NavItem[] {
  return NAV_ITEMS.filter(({ roles }) => !roles || roles.includes(role));
}
