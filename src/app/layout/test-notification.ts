import { AppNotification } from '../core/models';

// Test support. Only imported by specs.

export function notificationWith(changes: Partial<AppNotification> = {}): AppNotification {
  return {
    id: 'n1',
    type: 'syllabus-status-changed',
    title: 'Syllabus status: Approved',
    message: 'Alex Rivera changed the status of "Web Fundamentals" to Approved.',
    syllabusId: 'x1',
    read: false,
    createdAt: '2026-06-02T09:00:00.000Z',
    ...changes,
  };
}
