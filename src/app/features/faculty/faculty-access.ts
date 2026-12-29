import { User, UserSummary } from '../../core/models';

/** Who may open a person's faculty page. The API enforces the same rule. */
export function canOpenFaculty(reader: User | null, person: UserSummary): boolean {
  return (
    reader?.role === 'administrator' ||
    (reader?.role === 'area-chair' && reader.department === person.department)
  );
}
