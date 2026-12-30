import { DashboardSummary } from '../../core/models';
import { syllabusWith } from '../syllabi/testing';

// Test support. Only imported by specs.

export function summaryWith(changes: Partial<DashboardSummary> = {}): DashboardSummary {
  return {
    syllabiByStatus: [
      { status: 'needs-review', count: 2 },
      { status: 'needs-revisions', count: 0 },
      { status: 'approved', count: 5 },
    ],
    usersByDepartment: [
      { department: 'wmad', count: 4 },
      { department: 'business-analytics', count: 3 },
      { department: 'service-management', count: 0 },
    ],
    syllabiBySchoolYear: [
      { schoolYear: { id: 'y2', title: 'SY 2026-2027' }, count: 6 },
      { schoolYear: { id: 'y1', title: 'SY 2025-2026' }, count: 1 },
    ],
    syllabiBySubject: [
      { subject: { id: 's1', courseCode: 'WEB-101', title: 'Web Fundamentals' }, count: 7 },
    ],
    recentSyllabi: [syllabusWith()],
    ...changes,
  };
}
