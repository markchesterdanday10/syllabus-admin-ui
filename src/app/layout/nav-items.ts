import { Role } from '../core/models';
import { REVIEWER_ROLES } from '../shared/constant/role.constant';

export interface NavItem {
  path: string;
  label: string;
  /** Name of a Lucide icon, which the sidebar has to provide. */
  icon: string;
  /** Who sees the link. Everyone when left out. */
  roles?: readonly Role[];
}

export interface NavGroup {
  label: string;
  items: readonly NavItem[];
}

const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: 'Manage',
    items: [
      {
        path: '/dashboard',
        label: 'Dashboard',
        icon: 'lucideLayoutDashboard',
        roles: REVIEWER_ROLES,
      },
      { path: '/syllabi', label: 'Syllabi', icon: 'lucideFileText', roles: REVIEWER_ROLES },
      {
        path: '/school-years',
        label: 'School years',
        icon: 'lucideCalendarDays',
        roles: REVIEWER_ROLES,
      },
      { path: '/subjects', label: 'Subjects', icon: 'lucideBookOpen', roles: REVIEWER_ROLES },
      { path: '/faculty', label: 'Faculty', icon: 'lucideUsers', roles: REVIEWER_ROLES },
    ],
  },
  {
    label: 'Personal',
    items: [
      { path: '/my-files', label: 'My files', icon: 'lucideFolder' },
      { path: '/account', label: 'Account', icon: 'lucideCircleUser' },
    ],
  },
];

/** The links this role can use, without the groups that would be empty. */
export function navGroupsFor(role: Role): NavGroup[] {
  return NAV_GROUPS.map(({ label, items }) => ({
    label,
    items: items.filter(({ roles }) => !roles || roles.includes(role)),
  })).filter(({ items }) => items.length > 0);
}

/** The link whose page, or a page below it, has this path. */
export function navItemOf(path: string): NavItem | undefined {
  return NAV_GROUPS.flatMap(({ items }) => items).find(
    (item) => path === item.path || path.startsWith(`${item.path}/`),
  );
}
