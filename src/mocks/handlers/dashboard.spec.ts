import { DashboardSummary, Page, Syllabus } from '../../app/core/models';
import { db } from '../db';
import { call, signInAs, useMockApi } from '../testing';

describe('dashboard handler', () => {
  useMockApi();

  it('gives a chair the same totals as an administrator, for all departments', async () => {
    signInAs('admin');
    const { status, body } = await call<DashboardSummary>('GET', '/dashboard');
    expect(status).toBe(200);
    expect(body.syllabiByStatus).toEqual([
      { status: 'needs-review', count: 7 },
      { status: 'needs-revisions', count: 6 },
      { status: 'approved', count: 17 },
    ]);
    expect(body.usersByDepartment.map(({ count }) => count)).toEqual([5, 5, 5]);
    signInAs('chair');
    expect((await call('GET', '/dashboard')).body).toEqual(body);
  });

  it('includes unused school years, newest first, and unused subjects, by course code', async () => {
    signInAs('admin');
    const { body } = await call<DashboardSummary>('GET', '/dashboard');
    expect(body.syllabiBySchoolYear.map((x) => [x.schoolYear.title, x.count])).toEqual([
      ['SY 2027-2028', 0],
      ['SY 2026-2027', 14],
      ['SY 2025-2026', 9],
      ['SY 2024-2025', 7],
    ]);
    const codes = body.syllabiBySubject.map(({ subject }) => subject.courseCode);
    expect(codes).toHaveLength(12);
    expect(codes).toEqual([...codes].sort());
    expect(body.syllabiBySubject.filter(({ count }) => count === 0)).toHaveLength(2);
  });

  it('includes zero counts for statuses and departments', async () => {
    signInAs('admin');
    db.syllabi = [];
    db.users = db.users.filter(({ department }) => department === 'wmad');
    const { body } = await call<DashboardSummary>('GET', '/dashboard');
    expect(body.syllabiByStatus.map(({ count }) => count)).toEqual([0, 0, 0]);
    expect(body.usersByDepartment.map(({ count }) => count)).toEqual([5, 0, 0]);
    expect(body.recentSyllabi).toEqual([]);
  });

  it('shows the five most recently updated syllabi', async () => {
    signInAs('admin');
    await call('PUT', '/syllabi/syllabus-02/status', { status: 'needs-review' });
    const { body } = await call<DashboardSummary>('GET', '/dashboard');
    const newest = await call<Page<Syllabus>>('GET', '/syllabi?pageSize=5');
    expect(body.recentSyllabi[0].id).toBe('syllabus-02');
    expect(body.recentSyllabi).toEqual(newest.body.items);
  });
});
