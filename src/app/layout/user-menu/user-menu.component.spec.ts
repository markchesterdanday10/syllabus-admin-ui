import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { NotifyService } from '../../core/notify/notify.service';
import {
  chooseMenuItem,
  findDialog,
  findMenu,
  openDialog,
  nameOf,
  press,
  pressEscape,
} from '../../shared/testing';
import { testUser } from '../test-user';
import { UserMenuComponent } from './user-menu.component';

describe('UserMenuComponent', () => {
  const auth = { logout: vi.fn<() => Promise<void>>() };
  const notify = { apiError: vi.fn() };
  let fixture: ComponentFixture<UserMenuComponent>;
  let navigate: ReturnType<typeof vi.spyOn>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('../../shared/confirm-dialog/confirm-dialog.component'), 30_000);

  beforeEach(async () => {
    auth.logout.mockReset().mockResolvedValue();
    notify.apiError.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: NotifyService, useValue: notify },
      ],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(UserMenuComponent);
    fixture.componentRef.setInput('user', testUser());
    await fixture.whenStable();
  });

  const trigger = () => (fixture.nativeElement as HTMLElement).querySelector('button');
  const avatar = () => trigger()?.querySelector('app-avatar');
  const icon = () => avatar()?.querySelector('[aria-hidden=true]') ?? null;
  const triggerName = () => {
    const button = trigger();
    return button && nameOf(button);
  };

  async function openMenu(): Promise<void> {
    trigger()?.focus();
    trigger()?.click();
    await fixture.whenStable();
  }

  /** Picks "Log out" and waits for the lazily loaded dialog. */
  async function chooseLogOut(): Promise<HTMLElement> {
    await openMenu();
    chooseMenuItem('Log out');
    return vi.waitFor(openDialog);
  }

  async function answer(name: string): Promise<void> {
    press(openDialog(), name);
    await vi.waitFor(() => expect(findDialog()).toBeNull());
    await fixture.whenStable();
  }

  it('shows the initials, the name and the email address', () => {
    expect(avatar()?.textContent.trim()).toBe('JC');
    expect(icon()).toBeNull();
    // The visible text is part of the name, so that people using voice control can say what they see.
    expect(triggerName()).toMatch(/^Juan Dela Cruz, MSIT\s*juan@example\.com\s*Account menu$/);
  });

  it('shows an icon when the name has no initials', async () => {
    fixture.componentRef.setInput('user', testUser({ name: ' ' }));
    await fixture.whenStable();

    expect(icon()).not.toBeNull();
    expect(triggerName()).toContain('Account menu');
  });

  it('shows who is signed in and names the menu after them', async () => {
    await openMenu();

    const menu = findMenu();
    const details = document.getElementById(menu?.getAttribute('aria-labelledby') ?? '');
    expect(details?.textContent).toContain('Juan Dela Cruz, MSIT');
    expect(details?.textContent).toContain('juan@example.com');
    expect(details?.textContent).toContain('Administrator');
    expect(menu?.querySelector('a')?.getAttribute('href')).toBe('/account');
  });

  it('closes on Escape and returns focus to its button', async () => {
    await openMenu();
    expect(findMenu()?.contains(document.activeElement)).toBe(true);

    pressEscape();
    await fixture.whenStable();

    expect(findMenu()).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  it('logs out after confirming, then opens the login page', async () => {
    const dialog = await chooseLogOut();
    expect(dialog.querySelector('h2')?.textContent).toBe('Log out?');
    expect(auth.logout).not.toHaveBeenCalled();

    await answer('Log out');

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledExactlyOnceWith('/login'));
    expect(auth.logout).toHaveBeenCalledOnce();
    expect(notify.apiError).not.toHaveBeenCalled();
  });

  it('does nothing when cancelled', async () => {
    await chooseLogOut();

    await answer('Cancel');

    expect(auth.logout).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('reports a failure and stays on the page', async () => {
    const error = new Error('offline');
    auth.logout.mockRejectedValue(error);
    await chooseLogOut();

    await answer('Log out');

    await vi.waitFor(() => expect(notify.apiError).toHaveBeenCalledExactlyOnceWith(error));
    expect(navigate).not.toHaveBeenCalled();
  });
});
