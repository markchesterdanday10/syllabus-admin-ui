import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AuthService } from '../../core/auth/auth.service';
import { User } from '../../core/models';
import { findButton, nameOf, press, pressEscape } from '../../shared/testing';
import { NotificationsService } from '../notifications.service';
import { testUser } from '../test-user';
import { ShellComponent } from './shell.component';

@Component({ template: '<h1>Page</h1><button type="button">Filter</button>' })
class Page {}

@Component({ template: '<button type="button">Log in</button>' })
class LoginPage {}

describe('ShellComponent', () => {
  const user = signal<User | null>(null);
  let screen: { resize: (to: { wide: boolean }) => void };
  let router: RouterTestingHarness;

  /** jsdom has no media queries. The sidebar asks for one, which matches on a narrow screen. */
  function stubScreen({ wide }: { wide: boolean }): typeof screen {
    const query = Object.assign(new EventTarget(), { matches: !wide });
    vi.stubGlobal('matchMedia', () => query);
    return {
      resize: (to) => {
        query.matches = !to.wide;
        query.dispatchEvent(Object.assign(new Event('change'), { matches: query.matches }));
      },
    };
  }

  // The sidebar remembers whether it was open.
  const forgetSidebar = () => (document.cookie = 'sidebar_state=; path=/; max-age=0');

  beforeEach(forgetSidebar);
  afterEach(() => {
    vi.unstubAllGlobals();
    forgetSidebar();
  });

  async function open(url: string, options: { wide: boolean }): Promise<HTMLElement> {
    user.set(testUser());
    screen = stubScreen(options);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'login', component: LoginPage },
          { path: '', component: ShellComponent, children: [{ path: '**', component: Page }] },
        ]),
        { provide: AuthService, useValue: { user } },
        { provide: NotificationsService, useValue: { list: () => Promise.resolve([]) } },
      ],
    });
    router = await RouterTestingHarness.create(url);
    await settle();
    return router.fixture.nativeElement as HTMLElement;
  }

  async function goTo(url: string): Promise<void> {
    await router.navigateByUrl(url);
    await settle();
  }

  /** Long enough for a menu that is wrongly closing to be gone. */
  async function settle(): Promise<void> {
    await router.fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
  }

  /** The navigation on screen. On a narrow screen it can open outside the page. */
  const navigation = () =>
    [...document.querySelectorAll('nav')].filter(
      (nav) => nameOf(nav) === 'Main' && nav.closest('[inert]') === null,
    );
  const toggle = () => findButton(document, 'Toggle sidebar');
  const isExpanded = () => toggle()?.getAttribute('aria-expanded');
  const closeButton = () => findButton(document, 'Close sidebar');
  /** Whether the page is hidden from screen readers, because the navigation covers it. */
  const isBlocked = () => document.querySelector('main')?.closest('[aria-hidden=true]') !== null;

  /** Opens the sidebar of a narrow screen, which takes the focus and blocks the page. */
  async function openSidebar(): Promise<void> {
    toggle()?.focus();
    press(document, 'Toggle sidebar');
    await vi.waitFor(() => {
      const sidebar = navigation()[0]?.closest('[role=dialog]');
      expect(sidebar?.contains(document.activeElement)).toBe(true);
      expect(isBlocked()).toBe(true);
    });
  }

  /** jsdom has no animations. Returns a function that ends the one of the closing navigation. */
  function animateClosing(): () => void {
    let finish: () => void = () => undefined;
    const animation = {
      playState: 'running',
      finished: new Promise<void>((resolve) => (finish = resolve)),
    };
    const isClosing = () => document.querySelector('[role=dialog] [data-state=closed]') !== null;
    Element.prototype.getAnimations = () =>
      isClosing() ? [animation as unknown as Animation] : [];
    onTestFinished(() => {
      Reflect.deleteProperty(Element.prototype, 'getAnimations');
    });
    return finish;
  }

  async function expectClosed(focused: () => Element | null | undefined): Promise<void> {
    await vi.waitFor(() => {
      expect(navigation()).toHaveLength(0);
      expect(isBlocked()).toBe(false);
      expect(document.activeElement).toBe(focused());
    });
  }

  describe('on a wide screen', () => {
    it('keeps the sidebar open beside the page', async () => {
      await open('/dashboard', { wide: true });

      expect(navigation()).toHaveLength(1);
      expect(isExpanded()).toBe('true');
      expect(isBlocked()).toBe(false);
      expect(closeButton()).toBeUndefined();

      navigation()[0].querySelector('a')?.focus();
      pressEscape();
      await settle();
      expect(navigation()).toHaveLength(1);
      await goTo('/syllabi');
      expect(navigation()).toHaveLength(1);
    });

    it('hides the sidebar, also from the Tab key, until the button is used again', async () => {
      await open('/dashboard', { wide: true });

      press(document, 'Toggle sidebar');
      await settle();
      expect(navigation()).toHaveLength(0);
      expect(isExpanded()).toBe('false');
      expect(isBlocked()).toBe(false);
      await goTo('/syllabi');
      expect(navigation()).toHaveLength(0);

      press(document, 'Toggle sidebar');
      await settle();
      expect(navigation()).toHaveLength(1);
      expect(isExpanded()).toBe('true');
    });

    it('remembers that the sidebar was hidden', async () => {
      await open('/dashboard', { wide: true });
      press(document, 'Toggle sidebar');
      await settle();

      TestBed.resetTestingModule();
      await open('/dashboard', { wide: true });

      expect(navigation()).toHaveLength(0);
      expect(isExpanded()).toBe('false');
    });

    it('has one main region, after a skip link that comes first', async () => {
      const page = await open('/dashboard', { wide: true });
      const skipLink = page.querySelector('a');

      expect(page.querySelectorAll('main')).toHaveLength(1);
      expect(skipLink?.textContent).toBe('Skip to main content');

      skipLink?.click();
      expect(document.activeElement?.id).toBe('main');
    });
  });

  describe('on a narrow screen', () => {
    beforeEach(() => {
      // jsdom has no layout, and elements without a size are skipped when looking for a focus target.
      const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1);
      onTestFinished(() => width.mockRestore());
    });

    it('hides the sidebar until the button is used, and moves focus into it', async () => {
      await open('/dashboard', { wide: false });
      expect(navigation()).toHaveLength(0);
      expect(isExpanded()).toBe('false');
      expect(isBlocked()).toBe(false);

      await openSidebar();

      expect(navigation()).toHaveLength(1);
      expect(isExpanded()).toBe('true');
    });

    it('closes on Escape and returns focus to the button', async () => {
      await open('/dashboard', { wide: false });
      await openSidebar();

      pressEscape();

      await expectClosed(toggle);
    });

    it('closes with its own button', async () => {
      await open('/dashboard', { wide: false });
      await openSidebar();

      closeButton()?.focus();
      press(document, 'Close sidebar');

      await expectClosed(toggle);
    });

    it.each([
      ['another page', '/syllabi', () => document.querySelector('main')],
      ['the current page', '/dashboard', toggle],
    ])('closes when choosing the link of %s', async (_case, path, focused) => {
      await open('/dashboard', { wide: false });
      await openSidebar();

      navigation()[0].querySelector<HTMLElement>(`a[href="${path}"]`)?.click();

      await expectClosed(focused);
    });

    it('focuses another page only once the sidebar has slid away', async () => {
      await open('/dashboard', { wide: false });
      await openSidebar();
      const link = navigation()[0].querySelector<HTMLElement>('a[href="/syllabi"]');
      const finish = animateClosing();

      link?.focus();
      link?.click();
      await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/syllabi'));
      await settle();
      expect(isBlocked()).toBe(true);
      expect(document.activeElement).toBe(link);

      finish();
      await expectClosed(() => document.querySelector('main'));
    });

    it('follows the screen width', async () => {
      await open('/dashboard', { wide: false });
      await openSidebar();

      screen.resize({ wide: true });
      await settle();
      await vi.waitFor(() => expect(navigation()).toHaveLength(1));
      expect(isBlocked()).toBe(false);
      expect(closeButton()).toBeUndefined();

      screen.resize({ wide: false });
      await settle();
      expect(navigation()).toHaveLength(0);
      expect(isBlocked()).toBe(false);
      expect(isExpanded()).toBe('false');
    });
  });

  describe('after navigating', () => {
    it('focuses the main content and scrolls it to the top', async () => {
      const page = await open('/dashboard', { wide: true });
      const main = page.querySelector('main');
      if (main) {
        main.scrollTop = 200;
      }

      await goTo('/syllabi');

      expect(document.activeElement).toBe(main);
      expect(main?.scrollTop).toBe(0);
    });

    it('focuses the main content after logging in', async () => {
      await open('/login', { wide: true });

      await goTo('/dashboard');

      expect(document.activeElement?.id).toBe('main');
    });

    it('leaves focus alone on the first page load', async () => {
      await open('/dashboard', { wide: true });

      expect(document.activeElement).toBe(document.body);
    });

    it('leaves focus and scroll alone when only the query changes', async () => {
      const page = await open('/syllabi', { wide: true });
      const main = page.querySelector('main');
      const filter = main?.querySelector('button');
      if (main) {
        main.scrollTop = 200;
      }
      filter?.focus();

      await goTo('/syllabi?status=approved');

      expect(document.activeElement).toBe(filter);
      expect(main?.scrollTop).toBe(200);
    });
  });

  it('stays as it was between losing the user and leaving the page', async () => {
    const page = await open('/dashboard', { wide: true });
    const before = page.textContent;

    user.set(null);
    await settle();
    expect(page.textContent).toBe(before);

    await goTo('/login');
    expect(page.querySelector('app-shell')).toBeNull();
    expect(page.textContent).toContain('Log in');
  });
});
