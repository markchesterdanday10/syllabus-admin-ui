import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardSummary, Role, User } from '../../core/models';
import { testUser } from '../../layout/test-user';
import { apiFailure } from '../../shared/forms/testing';
import { syllabusWith } from '../syllabi/testing';
import { DashboardComponent } from './dashboard.component';
import { DashboardService } from './dashboard.service';
import { summaryWith } from './testing';
import { stubCanvas } from './testing-canvas';

describe('DashboardComponent', () => {
  const getSummary = vi.fn<() => Promise<DashboardSummary>>();
  let fixture: ComponentFixture<DashboardComponent>;

  stubCanvas();

  async function open(role: Role = 'administrator'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user: signal<User | null>(testUser({ role })) } },
        { provide: DashboardService, useValue: { getSummary } },
      ],
    });
    fixture = TestBed.createComponent(DashboardComponent);
    await fixture.whenStable();
  }

  const page = () => fixture.nativeElement as HTMLElement;
  const texts = (selector: string) =>
    [...page().querySelectorAll(selector)].map(({ textContent }) =>
      textContent.trim().replace(/\s+/g, ' '),
    );
  const card = (heading: string) => `table[aria-label="${heading}"] tbody`;
  const links = (selector: string) =>
    [...page().querySelectorAll(`${selector} a`)].map((link) => link.getAttribute('href'));

  it('shows the totals, each linked to the list it counts', async () => {
    getSummary.mockResolvedValue(summaryWith());
    await open();

    expect(texts('h1')).toEqual(['Dashboard']);
    expect(texts(`${card('Syllabi by status')} :is(th, td)`)).toEqual([
      'Needs review',
      '2',
      'Needs revisions',
      '0',
      'Approved',
      '5',
    ]);
    expect(links(card('Syllabi by status'))[0]).toBe('/syllabi?status=needs-review');
    expect(texts(`${card('Syllabi by school year')} :is(th, td)`)).toEqual([
      'SY 2026-2027',
      '6',
      'SY 2025-2026',
      '1',
    ]);
    expect(links(card('Syllabi by school year'))[0]).toBe('/syllabi?schoolYearId=y2');
    expect(links(card('Subjects with the most syllabi'))).toEqual(['/syllabi?subjectId=s1']);
  });

  it.each<[Role, string[]]>([
    [
      'administrator',
      [
        '/faculty?department=wmad',
        '/faculty?department=business-analytics',
        '/faculty?department=service-management',
      ],
    ],
    ['area-chair', []],
  ])('links the %s from departments to %j', async (role, expected) => {
    getSummary.mockResolvedValue(summaryWith());
    await open(role);

    expect(texts(`${card('People by department')} td`)).toEqual(['4', '3', '0']);
    expect(links(card('People by department'))).toEqual(expected);
  });

  it('shows the ten subjects with the most syllabi, without unused ones', async () => {
    const syllabiBySubject = Array.from({ length: 12 }, (_, index) => ({
      subject: { id: `s${index}`, courseCode: `C-${index}`, title: 'Subject' },
      count: index,
    }));
    getSummary.mockResolvedValue(summaryWith({ syllabiBySubject }));
    await open();

    const codes = texts(`${card('Subjects with the most syllabi')} th`);
    expect(codes).toHaveLength(10);
    expect(codes[0]).toBe('C-11');
    expect(codes.at(-1)).toBe('C-2');
  });

  it('lists the recently updated syllabi', async () => {
    const recentSyllabi = [syllabusWith(), syllabusWith({ id: 'x2', title: '<b>Second</b>' })];
    getSummary.mockResolvedValue(summaryWith({ recentSyllabi }));
    await open();

    expect(links('li')).toEqual(['/syllabi/x1', '/syllabi/x2']);
    expect(texts('li')).toEqual([
      'Web Fundamentals: Day section Sam Torres, Jun 2, 2026 Needs review',
      '<b>Second</b> Sam Torres, Jun 2, 2026 Needs review',
    ]);
  });

  it('says so when there are no syllabi yet', async () => {
    getSummary.mockResolvedValue(summaryWith({ recentSyllabi: [], syllabiBySubject: [] }));
    await open();

    expect(texts('li')).toEqual(['No syllabi yet.']);
    expect(texts('app-chart-card p')).toEqual(['Nothing to count yet.']);
  });

  it('loads again after a failure', async () => {
    getSummary.mockRejectedValueOnce(
      apiFailure(500, { code: 'internal-error', message: 'It broke.' }),
    );
    getSummary.mockResolvedValue(summaryWith());
    await open();
    expect(texts('[role=alert] p')).toEqual(['It broke.']);
    expect(page().querySelector('h2')).toBeNull();

    page().querySelector<HTMLButtonElement>('app-load-state button')?.click();
    await fixture.whenStable();

    expect(texts('h2')).toHaveLength(5);
  });
});
