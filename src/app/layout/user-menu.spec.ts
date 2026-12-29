import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';
import { NotifyService } from '../core/notify/notify.service';
import { testUser } from './test-user';
import { UserMenu } from './user-menu';

describe('UserMenu', () => {
  const auth = { logout: vi.fn<() => Promise<void>>() };
  const notify = { apiError: vi.fn() };
  let fixture: ComponentFixture<UserMenu>;
  let page: HarnessLoader;
  let menu: MatMenuHarness;
  let navigate: ReturnType<typeof vi.spyOn>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('../shared/confirm-dialog/confirm-dialog'), 30_000);

  beforeEach(async () => {
    auth.logout.mockReset().mockResolvedValue();
    notify.apiError.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
        { provide: AuthService, useValue: auth },
        { provide: NotifyService, useValue: notify },
      ],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(UserMenu);
    fixture.componentRef.setInput('user', testUser());
    page = TestbedHarnessEnvironment.documentRootLoader(fixture);
    menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
  });

  const trigger = () => (fixture.nativeElement as HTMLElement).querySelector('button');

  /** Picks "Log out" and waits for the lazily loaded dialog. */
  async function chooseLogOut(): Promise<MatDialogHarness> {
    await menu.open();
    await menu.clickItem({ text: /Log out/ });
    return vi.waitFor(() => page.getHarness(MatDialogHarness));
  }

  const dialogButton = (text: string) => page.getHarness(MatButtonHarness.with({ text }));

  it('shows the initials', () => {
    expect(trigger()?.textContent.trim()).toBe('JC');
    expect(trigger()?.getAttribute('aria-label')).toBe('JC Account menu');
  });

  it('shows an icon when the name has no initials', async () => {
    fixture.componentRef.setInput('user', testUser({ name: ' ' }));
    await fixture.whenStable();

    expect(trigger()?.querySelector('mat-icon')).not.toBeNull();
    expect(trigger()?.getAttribute('aria-label')).toBe('Account menu');
  });

  it('shows who is signed in and names the menu after them', async () => {
    await menu.open();

    const panel = document.querySelector('[role="menu"]');
    const details = document.getElementById(panel?.getAttribute('aria-labelledby') ?? '');
    expect(details?.textContent).toContain('Juan Dela Cruz, MSIT');
    expect(details?.textContent).toContain('juan@example.com');
    expect(details?.textContent).toContain('Administrator');
    expect(panel?.querySelector('a')?.getAttribute('href')).toBe('/account');
  });

  it('logs out after confirming, then opens the login page', async () => {
    const dialog = await chooseLogOut();
    expect(await dialog.getTitleText()).toBe('Log out?');
    expect(auth.logout).not.toHaveBeenCalled();

    await (await dialogButton('Log out')).click();

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledExactlyOnceWith('/login'));
    expect(auth.logout).toHaveBeenCalledOnce();
    expect(notify.apiError).not.toHaveBeenCalled();
  });

  it('does nothing when cancelled', async () => {
    await chooseLogOut();

    await (await dialogButton('Cancel')).click();

    expect(await page.getAllHarnesses(MatDialogHarness)).toHaveLength(0);
    expect(auth.logout).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('reports a failure and stays on the page', async () => {
    const error = new Error('offline');
    auth.logout.mockRejectedValue(error);
    await chooseLogOut();

    await (await dialogButton('Log out')).click();

    await vi.waitFor(() => expect(notify.apiError).toHaveBeenCalledExactlyOnceWith(error));
    expect(await page.getAllHarnesses(MatDialogHarness)).toHaveLength(0);
    expect(navigate).not.toHaveBeenCalled();
  });
});
