import { Syllabus, User } from '../../core/models';

/** Who may edit or delete a syllabus. The API enforces the same rule. */
export function canEditSyllabus(user: User | null, syllabus: Syllabus): boolean {
  return user !== null && (user.role === 'administrator' || user.id === syllabus.author.id);
}
