import { Role } from '../core/models';
import { NAV_GROUPS } from './nav-items.constant';
import { NavGroup, NavItem } from './nav-items.interface';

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
