import { SchoolYear } from '../../core/models';

// Test support. Only imported by specs.

export function schoolYearWith(changes: Partial<SchoolYear> = {}): SchoolYear {
  return {
    id: 'y1',
    title: 'SY 2026-2027',
    startDate: '2026-08-01',
    endDate: '2027-05-31',
    status: 'closed',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...changes,
  };
}
