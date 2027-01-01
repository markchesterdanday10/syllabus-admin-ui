import { Role } from '../core/models';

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
