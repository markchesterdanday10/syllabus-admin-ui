import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../../core/auth/auth.service';
import { Page, Role, Syllabus, User } from '../../../core/models';
import { testUser } from '../../../layout/test-user';
import { TableQuery } from '../../../shared/data-table/table.model';
import { apiFailure } from '../../../shared/forms/testing';
import { syllabusWith, userWith } from '../../syllabi/testing';
import { FacultyService } from '../faculty.service';
import { FacultyDetail } from './faculty-detail';

describe('FacultyDetail', () => {
  const get = vi.fn<(id: string) => Promise<User>>();
  const listSyllabi = vi.fn<(id: string, query: TableQuery) => Promise<Page<Syllabus>>>();
  let harness: RouterTestingHarness;

  beforeEach(() => {
    vi.resetAllMocks();
    get.mockImplementation((id) => Promise.resolve(userWith({ id })));
    listSyllabi.mockResolvedValue(pageOf(syllabusWith()));
  });

  const pageOf = (...items: Syllabus[]): Page<Syllabus> => ({
    items,
    total: items.length,
    page: 1,
    pageSize: 10,
  });

  /** Opens the address the way the router does, so that `id` can change on the page. */
  async function open(role: Role = 'administrator'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'faculty/:id', component: FacultyDetail }],
          withComponentInputBinding(),
        ),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: AuthService, useValue: { user: signal<User | null>(testUser({ role })) } },
        { provide: FacultyService, useValue: { get, listSyllabi } },
      ],
    });
    harness = await RouterTestingHarness.create('/faculty/u3');
    await harness.fixture.whenStable();
  }

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const texts = (selector: string) =>
    [...page().querySelectorAll(selector)].map(({ textContent }) => textContent.trim());

  it('shows the person', async () => {
    get.mockResolvedValue(userWith({ createdAt: '2026-01-01T12:00:00.000Z' }));
    await open();

    expect(get).toHaveBeenCalledExactlyOnceWith('u3');
    expect(texts('h1')).toEqual(['Sam Torres']);
    expect(texts('.person app-avatar')).toEqual(['ST']);
    expect(texts('dt')).toEqual(['Employee ID', 'Email', 'Department', 'Role', 'Date joined']);
    expect(texts('dd')).toEqual([
      'E-3',
      'sam@example.com',
      'Web and Mobile Application Development',
      'Faculty',
      'Jan 1, 2026',
    ]);
    expect(page().querySelector('a.back')?.getAttribute('href')).toBe('/faculty');
  });

  it('shows what the person typed as text', async () => {
    const name = '<img src=x onerror=alert(1)>';
    get.mockResolvedValue(userWith({ name, employeeId: '<b>1</b>' }));
    await open();

    expect(texts('h1')).toEqual([name]);
    expect(texts('dd')[0]).toBe('<b>1</b>');
    expect(page().querySelector('img, b')).toBeNull();
  });

  it.each<Role>(['administrator', 'area-chair'])('lists their syllabi for the %s', async (role) => {
    await open(role);

    expect(listSyllabi).toHaveBeenCalledExactlyOnceWith('u3', {
      page: 1,
      pageSize: 10,
      sort: 'updatedAt',
      direction: 'desc',
      filters: {},
    });
    expect(texts('h2')).toEqual(['Syllabi']);
    expect(texts('td')).toEqual([
      'Web Fundamentals: Day section',
      'WEB-101',
      'SY 2026-2027',
      'Needs review',
      'Jun 2, 2026',
    ]);
    expect(page().querySelector('td a')?.getAttribute('href')).toBe('/syllabi/x1');
    expect(page().querySelector('td app-status-chip')).not.toBeNull();
  });

  it('says so when the person has no syllabi', async () => {
    listSyllabi.mockResolvedValue(pageOf());
    await open();

    expect(texts('.empty')).toEqual(['No syllabi by this person yet.']);
  });

  it.each<[Role, string[]]>([
    ['administrator', ['/faculty/u3/edit']],
    ['area-chair', []],
  ])('links the %s to %j for editing', async (role, links) => {
    await open(role);

    const edit = [...page().querySelectorAll('a[href$="/edit"]')];
    expect(edit.map((link) => link.getAttribute('href'))).toEqual(links);
  });

  it('follows the address to another person, dropping late answers', async () => {
    let answerFourth: (person: User) => void = () => undefined;
    let answerFifthSyllabi: (syllabi: Page<Syllabus>) => void = () => undefined;
    await open();
    const opened = page().querySelector('app-faculty-detail');
    get.mockReturnValueOnce(new Promise((resolve) => (answerFourth = resolve)));
    await harness.navigateByUrl('/faculty/u4');
    expect(texts('h1')).toEqual(['Faculty member']);

    get.mockResolvedValueOnce(userWith({ id: 'u5', name: 'Fifth' }));
    listSyllabi.mockReturnValueOnce(new Promise((resolve) => (answerFifthSyllabi = resolve)));
    await harness.navigateByUrl('/faculty/u5');
    await vi.waitFor(() => expect(listSyllabi.mock.lastCall?.[0]).toBe('u5'));

    get.mockResolvedValueOnce(userWith({ id: 'u6', name: 'Sixth' }));
    listSyllabi.mockResolvedValueOnce(pageOf(syllabusWith({ id: 'x6', title: 'By the sixth' })));
    await harness.navigateByUrl('/faculty/u6');
    await vi.waitFor(() => expect(texts('td a')).toEqual(['By the sixth']));
    answerFourth(userWith({ id: 'u4', name: 'Fourth' }));
    answerFifthSyllabi(pageOf(syllabusWith({ title: 'By the fifth' })));
    await harness.fixture.whenStable();

    expect(page().querySelector('app-faculty-detail')).toBe(opened);
    expect(texts('h1')).toEqual(['Sixth']);
    expect(texts('td a')).toEqual(['By the sixth']);
  });

  it.each([
    [404, 'not-found', 'User not found.'],
    [403, 'forbidden', 'You do not have access to this.'],
  ] as const)('shows only the message for a %d', async (status, code, message) => {
    get.mockRejectedValue(apiFailure(status, { code, message }));
    await open();

    expect(texts('[role=alert]')).toEqual([message]);
    expect(texts('h1')).toEqual(['Faculty member']);
    expect(page().querySelector('dl, h2, table, button, a[href$="/edit"]')).toBeNull();
    expect(listSyllabi).not.toHaveBeenCalled();
  });

  it('loads again after a failure', async () => {
    get.mockRejectedValueOnce(apiFailure(500, { code: 'internal-error', message: 'It broke.' }));
    await open();

    page().querySelector<HTMLButtonElement>('app-load-state button')?.click();
    await harness.fixture.whenStable();

    expect(texts('h1')).toEqual(['Sam Torres']);
  });
});
