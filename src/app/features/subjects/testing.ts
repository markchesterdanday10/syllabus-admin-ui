import { Subject } from '../../core/models';

// Test support. Only imported by specs.

export function subjectWith(changes: Partial<Subject> = {}): Subject {
  return {
    id: 's1',
    courseCode: 'WEB-101',
    title: 'Web Fundamentals',
    description: 'First line\nSecond line',
    creditUnits: 2.5,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...changes,
  };
}
