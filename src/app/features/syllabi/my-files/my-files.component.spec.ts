import { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Role, ROLES, User } from '../../../core/models';
import { FormPage } from '../../../shared/forms/testing';
import { ListApi, openList, pageOf, SCHOOL_YEARS, SUBJECTS } from '../syllabus-list/testing';
import { syllabusWith, userWith } from '../testing';

describe('MyFilesComponent', () => {
  const list = vi.fn<ListApi['list']>();
  let page: FormPage<unknown>;
  let user: WritableSignal<User | null>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('./my-files.component'), 30_000);

  beforeEach(() => list.mockReset().mockResolvedValue(pageOf(syllabusWith())));

  async function open(url = '/my-files', role: Role = 'faculty'): Promise<void> {
    ({ page, user } = await openList(url, userWith({ role }), {
      list,
      schoolYears: () => Promise.resolve(SCHOOL_YEARS),
      subjects: () => Promise.resolve(SUBJECTS),
    }));
    await page.settle();
  }

  const texts = (selector: string) =>
    [...page.element.querySelectorAll(selector)].map(({ textContent }) => textContent.trim());

  it.each(ROLES)('lists only the own syllabi of the signed-in %s', async (role) => {
    await open('/my-files', role);

    expect(list).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 10,
      sort: 'updatedAt',
      direction: 'desc',
      filters: { authorId: 'u3' },
    });
    expect(texts('h1')).toEqual(['My files']);
    expect(texts('th')).toEqual(['Title', 'Subject', 'School year', 'Status', 'Last update']);
    expect(page.element.querySelector('td a')?.getAttribute('href')).toBe('/my-files/x1');
    expect(page.element.querySelector('a[href="/my-files/new"]')?.textContent).toBe('Add syllabus');
    expect(page.element.textContent).not.toContain('Export');
  });

  it('takes no author from the address, and adds none to it', async () => {
    await open('/my-files?status=approved&authorId=u9', 'administrator');
    expect(list).toHaveBeenCalledOnce();
    expect(list.mock.lastCall?.[0].filters).toEqual({ status: 'approved', authorId: 'u3' });

    await TestBed.inject(Router).navigateByUrl('/my-files');
    await page.choose('Subject', 'WEB-101: Web Fundamentals');

    expect(list.mock.lastCall?.[0].filters).toEqual({ subjectId: 's1', authorId: 'u3' });
    expect(TestBed.inject(Router).url).toBe('/my-files?subjectId=s1');
  });

  it('does not load again when the user logs out', async () => {
    await open();
    user.set(null);
    await page.settle();

    expect(list).toHaveBeenCalledOnce();
  });

  it('tells a new faculty member what to do', async () => {
    list.mockResolvedValue(pageOf());
    await open();

    expect(texts('[role=status] p')).toEqual([
      'You have no syllabi yet. Select “Add syllabus” to submit your first one for review.',
    ]);
  });
});
