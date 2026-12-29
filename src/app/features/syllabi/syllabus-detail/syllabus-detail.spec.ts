import { Component, signal } from '@angular/core';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../../core/auth/auth.service';
import { Syllabus, SyllabusStatus, User } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { formatDateTime } from '../../../shared/format';
import { apiFailure } from '../../../shared/forms/testing';
import { SyllabiService } from '../syllabi.service';
import { syllabusWith, userWith } from '../testing';
import { SyllabusDetail } from './syllabus-detail';

@Component({ template: '' })
class AnyPage {}

const author = userWith();
const administrator = userWith({ id: 'u1', role: 'administrator' });
const chair = userWith({ id: 'u2', role: 'area-chair' });

describe('SyllabusDetail', () => {
  const get = vi.fn();
  const deleteSyllabus = vi.fn();
  const setStatus = vi.fn();
  const listComments = vi.fn();
  const listVersions = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let harness: RouterTestingHarness;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('../../../shared/confirm-dialog/confirm-dialog'), 30_000);

  beforeEach(() => {
    vi.resetAllMocks();
    get.mockImplementation((id: string) => Promise.resolve(syllabusWith({ id })));
    deleteSyllabus.mockResolvedValue(undefined);
    listComments.mockResolvedValue([]);
    listVersions.mockResolvedValue([]);
    setStatus.mockImplementation((id: string, status: SyllabusStatus) =>
      Promise.resolve(syllabusWith({ id, status, updatedAt: '2026-07-01T09:00:00.000Z' })),
    );
  });

  /** Opens an address of the app the way the router does, so that `id` can change on the page. */
  async function open(user: User, url = '/syllabi/x1'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            {
              path: 'syllabi/:id',
              data: { areaPath: '/syllabi', areaName: 'Syllabi' },
              component: SyllabusDetail,
            },
            {
              path: 'my-files/:id',
              data: { areaPath: '/my-files', areaName: 'My files' },
              component: SyllabusDetail,
            },
            { path: '**', component: AnyPage },
          ],
          withComponentInputBinding(),
        ),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: AuthService, useValue: { user: signal<User | null>(user) } },
        { provide: NotifyService, useValue: { apiError, success } },
        {
          provide: SyllabiService,
          useValue: { get, delete: deleteSyllabus, setStatus, listComments, listVersions },
        },
      ],
    });
    harness = await RouterTestingHarness.create();
    await goTo(url);
  }

  async function goTo(url: string): Promise<void> {
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
  }

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const heading = () => page().querySelector('h1')?.textContent;
  const currentUrl = () => TestBed.inject(Router).url;
  const actions = () => {
    const names = [
      ...page().querySelectorAll('app-page-header a[matButton], app-page-header button'),
    ];
    // The icon of the menu is not part of its name.
    return names.map(({ textContent }) => textContent.replace('arrow_drop_down', '').trim());
  };
  const button = (root: Element, name: string) =>
    [...root.querySelectorAll('button')].find(({ textContent }) => textContent.trim() === name);

  /** What is listed under a term, one entry for each line. */
  const detail = (term: string) => {
    const entry = [...page().querySelectorAll('dl > div')].find(
      (candidate) => candidate.querySelector('dt')?.textContent === term,
    );
    return [...(entry?.querySelectorAll('dd') ?? [])].map(({ textContent }) => textContent.trim());
  };

  async function openDeleteDialog(): Promise<Element> {
    button(page(), 'Delete')?.click();
    return vi.waitFor(() => {
      const element = document.querySelector('mat-dialog-container');
      expect(element).not.toBeNull();
      return element as Element;
    });
  }

  describe('comments and past versions', () => {
    const headings = () => [...page().querySelectorAll('h2')].map(({ textContent }) => textContent);

    it('shows those of the syllabus below its description', async () => {
      await open(author, '/my-files/x1');

      expect(headings()).toEqual(['Description', 'Comments (0)', 'Past versions']);
      expect(listComments).toHaveBeenCalledExactlyOnceWith('x1');
      expect(listVersions).toHaveBeenCalledExactlyOnceWith('x1');
    });

    it('leaves them out when the syllabus could not be loaded', async () => {
      get.mockRejectedValue(apiFailure(404, { code: 'not-found', message: 'Not found.' }));
      await open(author, '/my-files/x1');

      expect(headings()).toEqual([]);
      expect(listComments).not.toHaveBeenCalled();
      expect(listVersions).not.toHaveBeenCalled();
    });

    it('keeps them, and a half-written comment, when the status changes', async () => {
      await open(chair);
      const box = page().querySelector('textarea');

      page().querySelector<HTMLButtonElement>('app-status-menu button')?.click();
      await harness.fixture.whenStable();
      [...document.querySelectorAll<HTMLButtonElement>('[role=menuitemradio]')]
        .find(({ textContent }) => textContent.includes('Approved'))
        ?.click();
      await harness.fixture.whenStable();

      expect(detail('Status')).toEqual(['Approved']);
      expect(box).not.toBeNull();
      expect(page().querySelector('textarea')).toBe(box);
      expect(listComments).toHaveBeenCalledOnce();
    });
  });

  describe('details', () => {
    it('shows the syllabus', async () => {
      const syllabus = syllabusWith({ version: 3 });
      get.mockResolvedValue(syllabus);
      await open(chair);

      expect(get).toHaveBeenCalledExactlyOnceWith('x1');
      expect(heading()).toBe('Web Fundamentals: Day section');
      expect(detail('Status')).toEqual(['Needs review']);
      expect(detail('Author')).toEqual(['Sam Torres', 'Web and Mobile Application Development']);
      expect(detail('Subject')).toEqual(['WEB-101: Web Fundamentals']);
      expect(detail('School year')).toEqual(['SY 2026-2027']);
      expect(detail('Version')).toEqual(['3']);
      expect(detail('Created')).toEqual([formatDateTime(syllabus.createdAt)]);
      expect(detail('Last updated')).toEqual([formatDateTime(syllabus.updatedAt)]);
      expect(detail('File')).toEqual(['No file attached']);
    });

    it('names the file and its size, without a link', async () => {
      get.mockResolvedValue(
        syllabusWith({
          file: { name: 'web.pdf', mimeType: 'application/pdf', sizeBytes: 184_320 },
        }),
      );
      await open(author, '/my-files/x1');

      expect(detail('File')).toEqual(['web.pdf', '184.3 kB']);
      expect(page().querySelector('dl a')).toBeNull();
    });

    it('shows what the user wrote as text, keeping line breaks', async () => {
      const title = '<img src=x onerror=alert(1)>';
      const description = '<b>Week 1</b>\n\n&amp; week 2';
      get.mockResolvedValue(syllabusWith({ title, description }));
      await open(author, '/my-files/x1');

      expect(heading()).toBe(title);
      expect(page().querySelector('section p')?.textContent).toBe(description);
      expect(page().querySelector('img, b')).toBeNull();
    });
  });

  describe('links and actions', () => {
    it.each([
      ['an administrator', administrator, '/syllabi', 'Syllabi', true, true],
      ['an administrator', administrator, '/my-files', 'My files', true, true],
      ['a chair', chair, '/syllabi', 'Syllabi', true, false],
      ['a chair', chair, '/my-files', 'My files', true, false],
      ['a chair who is the author', { ...chair, id: 'u3' }, '/syllabi', 'Syllabi', true, true],
      ['a chair who is the author', { ...chair, id: 'u3' }, '/my-files', 'My files', true, true],
      ['the author, in faculty,', author, '/my-files', 'My files', false, true],
    ])('shows %s in %3$s what they may use', async (_who, user, area, name, reviews, edits) => {
      await open(user, `${area}/x1`);

      const back = page().querySelector('app-page-header a.back');
      expect(back?.getAttribute('href')).toBe(area);
      expect(back?.textContent).toContain(name);
      const links = [...page().querySelectorAll('dl a')].map((link) => link.getAttribute('href'));
      expect(links).toEqual(reviews ? ['/faculty/u3', '/subjects/s1'] : []);
      expect(page().querySelector('a[href$="/edit"]')?.getAttribute('href')).toBe(
        edits ? `${area}/x1/edit` : undefined,
      );
      expect(actions()).toEqual([
        ...(reviews ? ['Set status'] : []),
        ...(edits ? ['Edit', 'Delete'] : []),
      ]);
    });
  });

  it('names the author without a link for a chair of another department', async () => {
    await open({ ...chair, department: 'business-analytics' });

    expect(detail('Author')).toEqual(['Sam Torres', 'Web and Mobile Application Development']);
    const links = [...page().querySelectorAll('dl a')].map((link) => link.getAttribute('href'));
    expect(links).toEqual(['/subjects/s1']);
  });

  describe('setting the status', () => {
    const statusMenu = () =>
      TestbedHarnessEnvironment.loader(harness.fixture).getHarness(MatMenuHarness);
    const items = () => [...document.querySelectorAll<HTMLElement>('[role=menuitemradio]')];

    /** Clicks items of the menu at once. The save only ends when the returned function is called. */
    async function startSaving(
      ...clicks: number[]
    ): Promise<(result: Syllabus | Error) => Promise<void>> {
      let answer: (result: Syllabus | Promise<Syllabus>) => void = () => undefined;
      setStatus.mockReturnValueOnce(new Promise<Syllabus>((resolve) => (answer = resolve)));
      await (await statusMenu()).open();
      const choices = items();
      clicks.forEach((index) => choices[index].click());
      await harness.fixture.whenStable();
      return async (result) => {
        answer(result instanceof Error ? Promise.reject(result) : result);
        await harness.fixture.whenStable();
      };
    }

    it('marks the current status in the menu', async () => {
      await open(chair);
      await (await statusMenu()).open();

      expect(items().map((item) => item.querySelector('span')?.textContent)).toEqual([
        'Needs review',
        'Needs revisions',
        'Approved',
      ]);
      expect(items().map((item) => item.getAttribute('aria-checked'))).toEqual([
        'true',
        'false',
        'false',
      ]);
    });

    it.each(['/syllabi', '/my-files'])('saves and shows the choice in %s', async (area) => {
      await open(chair, `${area}/x1`);
      const menu = await statusMenu();
      await menu.open();
      await menu.clickItem({ text: /Approved/ });

      expect(setStatus).toHaveBeenCalledExactlyOnceWith('x1', 'approved');
      expect(detail('Status')).toEqual(['Approved']);
      expect(detail('Last updated')).toEqual([formatDateTime('2026-07-01T09:00:00.000Z')]);
      expect(success).toHaveBeenCalledExactlyOnceWith('Status set to Approved.');
      expect(get).toHaveBeenCalledOnce();
      expect(await menu.isFocused()).toBe(true);

      await menu.open();
      expect(items().map((item) => item.getAttribute('aria-checked'))).toEqual([
        'false',
        'false',
        'true',
      ]);
    });

    it('sends nothing when the current status is chosen', async () => {
      await open(chair);
      const menu = await statusMenu();
      await menu.open();
      await menu.clickItem({ text: /Needs review/ });

      expect(await menu.isOpen()).toBe(false);
      expect(setStatus).not.toHaveBeenCalled();
      expect(success).not.toHaveBeenCalled();
    });

    it('keeps the old status and reports a failure', async () => {
      const failure = apiFailure(500, { code: 'internal-error', message: 'It broke.' });
      setStatus.mockRejectedValueOnce(failure);
      await open(chair);
      const menu = await statusMenu();
      await menu.open();
      await menu.clickItem({ text: /Approved/ });

      expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
      expect(success).not.toHaveBeenCalled();
      expect(detail('Status')).toEqual(['Needs review']);
      expect(await menu.isFocused()).toBe(true);

      await menu.open();
      await menu.clickItem({ text: /Approved/ });
      expect(detail('Status')).toEqual(['Approved']);
    });

    it('allows one change at a time and keeps the page and the focus meanwhile', async () => {
      await open(chair);
      // A double-click, then another status, before the menu has closed.
      const answer = await startSaving(2, 2, 1);

      const trigger = page().querySelector<HTMLElement>('app-status-menu button');
      expect(setStatus).toHaveBeenCalledExactlyOnceWith('x1', 'approved');
      expect(trigger?.getAttribute('aria-disabled')).toBe('true');
      expect(document.activeElement).toBe(trigger);
      expect(detail('Status')).toEqual(['Needs review']);
      trigger?.click();
      await harness.fixture.whenStable();
      expect(items()).toHaveLength(0);

      await answer(syllabusWith({ status: 'approved' }));
      await vi.waitFor(() => expect(detail('Status')).toEqual(['Approved']));
      expect(trigger?.getAttribute('aria-disabled')).not.toBe('true');
      expect(document.activeElement).toBe(trigger);
    });

    it('ignores an answer that arrives after another syllabus was opened', async () => {
      await open(chair);
      const answer = await startSaving(2);
      await goTo('/syllabi/x2');
      await answer(syllabusWith({ title: 'First', status: 'approved' }));

      expect(get).toHaveBeenLastCalledWith('x2');
      expect(heading()).toBe('Web Fundamentals: Day section');
      expect(detail('Status')).toEqual(['Needs review']);
      expect(success).not.toHaveBeenCalled();
      expect(apiError).not.toHaveBeenCalled();
      expect(page().querySelector('app-status-menu [aria-disabled=true]')).toBeNull();
    });

    it('says nothing about a success after the page was left, but reports a failure', async () => {
      await open(chair);
      const succeed = await startSaving(2);
      await goTo('/syllabi');
      await succeed(syllabusWith({ status: 'approved' }));
      expect(success).not.toHaveBeenCalled();
      expect(apiError).not.toHaveBeenCalled();
      expect(currentUrl()).toBe('/syllabi');

      await goTo('/syllabi/x1');
      const fail = await startSaving(2);
      await goTo('/syllabi');
      const failure = new Error('offline');
      await fail(failure);
      await vi.waitFor(() => expect(apiError).toHaveBeenCalledExactlyOnceWith(failure));
    });
  });

  describe('deleting', () => {
    it.each(['/syllabi', '/my-files'])('confirms, deletes and returns to %s', async (area) => {
      await open(administrator, `${area}/x1`);
      const dialog = await openDeleteDialog();
      expect(dialog.textContent).toContain(
        'Web Fundamentals: Day section will be deleted, along with its comments and past versions.',
      );
      button(dialog, 'Delete')?.click();

      await vi.waitFor(() => expect(currentUrl()).toBe(area));
      expect(deleteSyllabus).toHaveBeenCalledExactlyOnceWith('x1');
      expect(success).toHaveBeenCalledExactlyOnceWith('Syllabus deleted.');
    });

    it('does nothing when cancelled', async () => {
      await open(author, '/my-files/x1');
      button(await openDeleteDialog(), 'Cancel')?.click();

      await vi.waitFor(() => expect(document.querySelector('mat-dialog-container')).toBeNull());
      expect(deleteSyllabus).not.toHaveBeenCalled();
      expect(currentUrl()).toBe('/my-files/x1');
    });

    it('stays on the page with the reason when refused', async () => {
      const refusal = apiFailure(403, { code: 'forbidden', message: 'Not allowed.' });
      deleteSyllabus.mockRejectedValue(refusal);
      await open(author, '/my-files/x1');
      button(await openDeleteDialog(), 'Delete')?.click();

      await vi.waitFor(() => expect(apiError).toHaveBeenCalledExactlyOnceWith(refusal));
      expect(success).not.toHaveBeenCalled();
      expect(currentUrl()).toBe('/my-files/x1');
      expect(heading()).toBe('Web Fundamentals: Day section');
    });
  });

  describe('loading', () => {
    it.each([
      [404, 'not-found', 'Syllabus not found.'],
      [403, 'forbidden', 'You do not have access to this.'],
    ] as const)('shows only the message for a %d', async (status, code, message) => {
      get.mockRejectedValue(apiFailure(status, { code, message }));
      await open(author, '/my-files/x1');

      expect(page().querySelector('[role=alert]')?.textContent).toContain(message);
      expect(heading()).toBe('Syllabus');
      expect(page().querySelector('dl, section')).toBeNull();
      expect(actions()).toEqual([]);
    });

    it('loads again after a failure', async () => {
      get.mockRejectedValueOnce(apiFailure(500, { code: 'internal-error', message: 'It broke.' }));
      await open(author, '/my-files/x1');

      button(page(), 'Try again')?.click();
      await harness.fixture.whenStable();

      expect(heading()).toBe('Web Fundamentals: Day section');
    });

    it('shows the syllabus of the address, not one that arrives late', async () => {
      await open(author, '/my-files/x3');
      let answerLate: (syllabus: Syllabus) => void = () => undefined;
      get.mockReturnValueOnce(new Promise<Syllabus>((resolve) => (answerLate = resolve)));
      // Not `goTo`, which would wait for the answer.
      await harness.navigateByUrl('/my-files/x1');
      expect(heading()).toBe('Syllabus');

      get.mockResolvedValueOnce(syllabusWith({ id: 'x2', title: 'Second' }));
      await goTo('/my-files/x2');
      answerLate(syllabusWith({ title: 'First' }));
      await harness.fixture.whenStable();

      expect(heading()).toBe('Second');
    });
  });
});
