import { Role } from '../../../../core/models';

/** What administrators lose when they give themselves another role. */
export const LOSSES: Record<Exclude<Role, 'administrator'>, string> = {
  'area-chair':
    "You will no longer be able to edit people, subjects, school years or other people's syllabi, and will only see the faculty of your own department.",
  faculty: 'You will only be able to open your own files and your account.',
};
