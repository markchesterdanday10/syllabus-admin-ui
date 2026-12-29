import { Syllabus, User } from '../../core/models';

// Test support. Only imported by specs.

export function syllabusWith(changes: Partial<Syllabus> = {}): Syllabus {
  return {
    id: 'x1',
    title: 'Web Fundamentals: Day section',
    description: 'First line\nSecond line',
    status: 'needs-review',
    author: { id: 'u3', name: 'Sam Torres', department: 'wmad' },
    subject: { id: 's1', courseCode: 'WEB-101', title: 'Web Fundamentals' },
    schoolYear: { id: 'y1', title: 'SY 2026-2027' },
    file: null,
    version: 1,
    createdAt: '2026-06-01T09:00:00.000Z',
    updatedAt: '2026-06-02T09:00:00.000Z',
    ...changes,
  };
}

/** The author of `syllabusWith()`, unless changed. */
export function userWith(changes: Partial<User> = {}): User {
  return {
    id: 'u3',
    employeeId: 'E-3',
    name: 'Sam Torres',
    email: 'sam@example.com',
    department: 'wmad',
    role: 'faculty',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...changes,
  };
}
