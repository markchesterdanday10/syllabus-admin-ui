import { BreakpointObserver } from '@angular/cdk/layout';
import { TestKey } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatSidenavHarness } from '@angular/material/sidenav/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { User } from '../core/models';
import { NotificationsService } from './notifications.service';
import { Shell } from './shell';
import { testUser } from './test-user';

@Component({ template: '<h1>Page</h1><button type="button">Filter</button>' })
class Page {}

@Component({ template: '<button type="button">Log in</button>' })
class LoginPage {}

describe('Shell', () => {
  const user = signal<User | null>(null);
  let wide: BehaviorSubject<{ matches: boolean }>;
  let router: RouterTestingHarness;

  async function open(url: string, options: { wide: boolean }): Promise<HTMLElement> {
    user.set(testUser());
    wide = new BehaviorSubject({ matches: options.wide });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'login', component: LoginPage },
          { path: '', component: Shell, children: [{ path: '**', component: Page }] },
        ]),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: BreakpointObserver, useValue: { observe: () => wide } },
        { provide: AuthService, useValue: { user } },
        { provide: NotificationsService, useValue: { list: () => Promise.resolve([]) } },
      ],
    });
    router = await RouterTestingHarness.create(url);
    await router.fixture.whenStable();
    return router.fixture.nativeElement as HTMLElement;
  }

  async function goTo(url: string): Promise<void> {
    await router.navigateByUrl(url);
    await router.fixture.whenStable();
  }

  const loader = () => TestbedHarnessEnvironment.loader(router.fixture);
  const drawer = () => loader().getHarness(MatSidenavHarness);
  const menuButtons = () =>
    loader().getAllHarnesses(MatButtonHarness.with({ selector: '[aria-label="Open menu"]' }));

  async function openDrawer(page: HTMLElement): Promise<MatSidenavHarness> {
    const [button] = await menuButtons();
    await button.focus();
    await button.click();
    await vi.waitFor(() =>
      expect(page.querySelector('mat-sidenav')?.contains(document.activeElement)).toBe(true),
    );
    return drawer();
  }

  describe('on a wide screen', () => {
    it('keeps the sidebar open without a menu button', async () => {
      await open('/dashboard', { wide: true });
      const sidebar = await drawer();

      expect(await sidebar.getMode()).toBe('side');
      expect(await sidebar.isOpen()).toBe(true);
      expect(await menuButtons()).toHaveLength(0);

      await (await sidebar.host()).sendKeys(TestKey.ESCAPE);
      await goTo('/syllabi');
      expect(await sidebar.isOpen()).toBe(true);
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
    it('hides the sidebar until the menu button is used, and moves focus into it', async () => {
      const page = await open('/dashboard', { wide: false });
      expect(await (await drawer()).isOpen()).toBe(false);

      const sidebar = await openDrawer(page);

      expect(await sidebar.getMode()).toBe('over');
      expect(await sidebar.isOpen()).toBe(true);
    });

    it('closes on Escape and returns focus to the menu button', async () => {
      const page = await open('/dashboard', { wide: false });
      const sidebar = await openDrawer(page);

      await (await sidebar.host()).sendKeys(TestKey.ESCAPE);

      expect(await sidebar.isOpen()).toBe(false);
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Open menu');
    });

    it('closes with its own button', async () => {
      const page = await open('/dashboard', { wide: false });
      const sidebar = await openDrawer(page);

      page.querySelector<HTMLElement>('[aria-label="Close menu"]')?.click();

      expect(await sidebar.isOpen()).toBe(false);
    });

    it.each([
      ['another page', '/syllabi', 'main'],
      ['the current page', '/dashboard', ''],
    ])('closes when choosing the link of %s', async (_case, path, focusedId) => {
      const page = await open('/dashboard', { wide: false });
      const sidebar = await openDrawer(page);

      page.querySelector<HTMLElement>(`a[href="${path}"]`)?.click();
      await router.fixture.whenStable();

      expect(await sidebar.isOpen()).toBe(false);
      expect(page.querySelector('mat-sidenav-content')?.hasAttribute('inert')).toBe(false);
      await vi.waitFor(() => expect(document.activeElement?.id).toBe(focusedId));
    });

    it('follows the screen width', async () => {
      const page = await open('/dashboard', { wide: false });
      const sidebar = await openDrawer(page);

      wide.next({ matches: true });
      expect(await sidebar.getMode()).toBe('side');
      expect(await sidebar.isOpen()).toBe(true);

      wide.next({ matches: false });
      expect(await sidebar.getMode()).toBe('over');
      expect(await sidebar.isOpen()).toBe(false);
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
    await router.fixture.whenStable();
    expect(page.textContent).toBe(before);

    await goTo('/login');
    expect(page.querySelector('app-shell')).toBeNull();
    expect(page.textContent).toContain('Log in');
  });
});
