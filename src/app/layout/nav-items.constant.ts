import { REVIEWER_ROLES } from '../shared/constant/role.constant';
import { NavGroup } from './nav-items.interface';

export const NAV_GROUPS: readonly NavGroup[] = [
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
