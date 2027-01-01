import type { MenuAlign } from '@spartan-ng/brain/core';

/** Ours. Tried when a menu does not fit, which would otherwise be pushed against the edge of the screen. */
export const OTHER_ALIGN: Record<MenuAlign, MenuAlign> = {
  start: 'end',
  center: 'center',
  end: 'start',
};
