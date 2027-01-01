import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Role, Subject } from '../../../core/models';
import { apiFailure, FormPage } from '../../../shared/forms/testing';
import { findButton, press } from '../../../shared/testing';
import { syllabusWith, userWith } from '../testing';
import { ListApi, openList, pageOf, SCHOOL_YEARS, SUBJECTS } from './testing';

describe('SyllabusListComponent', () => {
  const list = vi.fn<ListApi['list']>();
  const schoolYears = vi.fn<ListApi['schoolYears']>();
  const subjects = vi.fn<ListApi['subjects']>();
  let page: FormPage<unknown>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('./syllabus-list.component'), 30_000);

  beforeEach(() => {
    list.mockReset().mockResolvedValue(pageOf(syllabusWith()));
    schoolYears.mockReset().mockResolvedValue(SCHOOL_YEARS);
    subjects.mockReset().mockResolvedValue(SUBJECTS);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function open(url = '/syllabi', role: Role = 'administrator'): Promise<void> {
    ({ page } = await openList(url, userWith({ id: 'u1', role }), {
      list,
      schoolYears,
      subjects,
    }));
  }

  const texts = (selector: string) =>
    [...page.element.querySelectorAll(selector)].map(({ textContent }) => textContent.trim());

  it('lists the newest updates first, each title linking to its page', async () => {
    await open();
    await page.settle();

    expect(list).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 10,
      sort: 'updatedAt',
      direction: 'desc',
      filters: {},
    });
    expect(texts('h1')).toEqual(['Syllabi']);
    expect(texts('th')).toEqual([
      'Title',
      'Author',
      'Subject',
      'School year',
      'Status',
      'Last update',
    ]);
    expect(texts('td')).toEqual([
      'Web Fundamentals: Day section',
      'Sam Torres',
      'WEB-101',
      'SY 2026-2027',
      'Needs review',
      'Jun 2, 2026',
    ]);
    expect(page.element.querySelector('td a')?.getAttribute('href')).toBe('/syllabi/x1');
    expect(page.element.querySelector('td app-status-chip')).not.toBeNull();
  });

  it('sorts only by what the API can sort', async () => {
    await open();
    await page.settle();

    expect(texts('th[aria-sort]')).toEqual(['Title', 'Author', 'Status', 'Last update']);
  });

  it('sends the chosen filters and puts them in the address', async () => {
    await open();

    await page.choose('Status', 'Approved');
    await page.choose('School year', 'SY 2025-2026');
    await page.choose('Subject', 'BA-101: Introduction to Analytics');

    const filters = { status: 'approved', schoolYearId: 'y2', subjectId: 's2' };
    expect(list.mock.lastCall?.[0]).toMatchObject({ page: 1, filters });
    expect(TestBed.inject(Router).parseUrl(TestBed.inject(Router).url).queryParams).toEqual(
      filters,
    );
  });

  it('waits for the options, so that filters in the address apply to the first request', async () => {
    let finish: ((all: Subject[]) => void) | undefined;
    subjects.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    await open('/syllabi?search=web&status=approved&schoolYearId=y2&subjectId=s1');

    await vi.waitFor(() => expect(schoolYears).toHaveBeenCalledOnce());
    expect(subjects).toHaveBeenCalledOnce();
    expect(page.element.querySelector('app-load-state [aria-label=Loading]')).not.toBeNull();
    expect(page.element.querySelector('table')).toBeNull();
    expect(list).not.toHaveBeenCalled();

    finish?.(SUBJECTS);
    await page.settle();

    expect(list).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 10,
      sort: 'updatedAt',
      direction: 'desc',
      search: 'web',
      filters: { status: 'approved', schoolYearId: 'y2', subjectId: 's1' },
    });
    expect(await page.value('Status')).toBe('Approved');
    expect(await page.value('School year')).toBe('SY 2025-2026');
    expect(await page.value('Subject')).toBe('WEB-101: Web Fundamentals');
  });

  it('says why the options could not be loaded and tries again', async () => {
    schoolYears.mockRejectedValueOnce(
      apiFailure(500, { code: 'internal-error', message: 'It broke.' }),
    );
    await open('/syllabi?schoolYearId=y1');
    await page.settle();
    expect(texts('[role=alert]')[0]).toContain('It broke.');
    expect(page.element.querySelector('table')).toBeNull();
    expect(list).not.toHaveBeenCalled();

    press(page.element, 'Try again');
    await page.settle();

    expect(texts('[role=alert]').join('')).toBe('');
    expect(list).toHaveBeenCalledOnce();
    expect(list.mock.lastCall?.[0].filters).toEqual({ schoolYearId: 'y1' });
    expect(texts('td')).toHaveLength(6);
  });

  it('lets administrators add, and export the status as text', async () => {
    const files: Blob[] = [];
    // jsdom has neither object URLs nor downloads.
    vi.stubGlobal(
      'URL',
      Object.assign(class extends URL {}, {
        createObjectURL: (file: Blob) => `blob:${files.push(file)}`,
        revokeObjectURL: () => undefined,
      }),
    );
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue();
    await open();
    await page.settle();
    expect(page.element.querySelector('a[href="/syllabi/new"]')?.textContent).toBe('Add syllabus');

    press(page.element, 'Export CSV');
    await vi.waitFor(() => expect(files).toHaveLength(1));

    expect((await files[0].text()).trim().split('\r\n')[1]).toBe(
      '"Web Fundamentals: Day section","Sam Torres","WEB-101","SY 2026-2027","Needs review","Jun 2, 2026"',
    );
  });

  it('has no add and export for area chairs', async () => {
    await open('/syllabi', 'area-chair');
    await page.settle();

    expect(texts('td')).toHaveLength(6);
    expect(page.element.querySelector('a[href="/syllabi/new"]')).toBeNull();
    expect(findButton(page.element, 'Export CSV')).toBeUndefined();
  });

  it('says so when there are no syllabi', async () => {
    list.mockResolvedValue(pageOf());
    await open();
    await page.settle();

    expect(texts('[role=status] p')).toEqual(['No syllabi yet.']);
  });
});
