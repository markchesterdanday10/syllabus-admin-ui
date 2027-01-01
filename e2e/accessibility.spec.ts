import { AxeBuilder } from '@axe-core/playwright';
import { Locator, Page } from '@playwright/test';
import { Account, expect, expectHeading, field, openAs, test } from './fixtures';

/** The third part is something that only shows once the page has loaded its data. */
type PageRow = [path: string, heading: string, loaded?: string];

const SIGNED_OUT: PageRow[] = [
  ['/login', 'Welcome'],
  ['/signup', 'Create an account'],
  ['/forgot-password', 'Forgot your password?'],
  ['/reset-password?token=any', 'Set a new password'],
  ['/no-such-page', 'Page not found'],
];

const SIGNED_IN: Record<Account, PageRow[]> = {
  admin: [
    ['/dashboard', 'Dashboard', 'WMAD-101'],
    ['/syllabi', 'Syllabi', 'Interface Design Studio: Studio section'],
    ['/syllabi/syllabus-22', 'Mobile App Development: Day section', 'Please also update'],
    ['/syllabi/new', 'Add syllabus', 'Description'],
    ['/syllabi/syllabus-22/edit', 'Edit syllabus', 'Save changes'],
    ['/school-years', 'School years', 'SY 2026-2027'],
    ['/school-years/new', 'Add school year'],
    ['/school-years/school-year-03/edit', 'Edit school year', 'Save changes'],
    ['/subjects', 'Subjects', 'WMAD-101'],
    ['/subjects/new', 'Add subject'],
    ['/subjects/subject-01', 'Web Fundamentals', 'Honours section'],
    ['/subjects/subject-01/edit', 'Edit subject', 'Save changes'],
    ['/faculty', 'Faculty', 'Avery Santos'],
    ['/faculty/user-03', 'Sam Torres', 'Interface Design Studio: Evening section'],
    ['/faculty/user-03/edit', 'Edit faculty member', 'Save changes'],
    ['/my-files', 'My files', 'No syllabi yet'],
    ['/account', 'Account', 'Delete account'],
  ],
  // Only the pages that look different from an administrator's.
  chair: [
    ['/dashboard', 'Dashboard', 'WMAD-101'],
    ['/syllabi/syllabus-22', 'Mobile App Development: Day section', 'Please also update'],
    ['/faculty', 'Faculty', 'Sam Torres'],
    ['/faculty/user-09', 'Faculty member', 'You do not have permission'],
    ['/account', 'Account', 'Only an administrator can change your department.'],
  ],
  faculty: [
    ['/my-files', 'My files', 'Interface Design Studio: Evening section'],
    ['/my-files/syllabus-22', 'Mobile App Development: Day section', 'Please also update'],
  ],
};

for (const row of SIGNED_OUT) {
  test(`signed out: ${row[0]}`, async ({ page }) => {
    await page.goto(row[0]);
    await expectAccessible(page, row);
  });
}

for (const [account, rows] of Object.entries(SIGNED_IN) as [Account, PageRow[]][]) {
  for (const row of rows) {
    test(`${account}: ${row[0]}`, async ({ page }) => {
      await openAs(page, account, row[0]);
      await expectAccessible(page, row);
    });
  }
}

test('form errors', async ({ page }) => {
  await page.goto('/signup');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByText('Enter your employee ID.')).toBeVisible();
  await expect(field(page, 'Employee ID')).toHaveAccessibleDescription('Enter your employee ID.');
  await expectNoViolations(page);
});

test('open menus and dialogs', async ({ page }) => {
  await openAs(page, 'faculty', '/my-files/syllabus-29');

  await page.getByRole('button', { name: 'Notifications' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expectNoViolations(page, { overlay: true });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);

  await page.getByRole('button', { name: 'Account menu' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expectNoViolations(page, { overlay: true });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);

  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expectNoViolations(page, { overlay: true });
});

test('open sidebar on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openAs(page, 'admin', '/subjects');
  await page.getByRole('button', { name: 'Toggle sidebar' }).click();
  await expect(page.getByRole('button', { name: 'Close sidebar' })).toBeVisible();
  await expectNoViolations(page);

  await page.getByRole('button', { name: 'Account menu' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expectNoViolations(page, { overlay: true });
});

test('hidden sidebar stays hidden on reload', async ({ page }) => {
  await openAs(page, 'admin', '/subjects');
  const sidebar = page.getByRole('navigation', { name: 'Main' });
  await expect(sidebar).toBeInViewport();

  await page.getByRole('button', { name: 'Toggle sidebar' }).click();
  await expect(sidebar).not.toBeInViewport();
  await expectNoViolations(page);

  // The page comes from the server before the app can hear a key. It loads these once it can.
  const appIsReady = page.waitForResponse('**/api/notifications');
  await page.reload();
  await expectHeading(page, 'Subjects');
  await expect(sidebar).not.toBeInViewport();
  await appIsReady;
  await page.keyboard.press('Control+b');
  await expect(sidebar).toBeInViewport();
});

test('theme follows the system until one is chosen', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/login');
  await expectHeading(page, 'Welcome');
  await expect(page.locator('html')).toContainClass('dark');
  await changeSystemTheme(page, 'light');

  await page.getByRole('button', { name: 'Theme: System' }).click();
  await page.getByRole('menuitemradio', { name: 'Dark' }).click();
  await expect(page.locator('html')).toContainClass('dark');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Theme: Dark' })).toBeVisible();
  await expect(page.locator('html')).toContainClass('dark');
});

test('theme shows before the app starts, even when storage is blocked', async ({ page }) => {
  let appIsBlocked = false;
  await page.route('**/main.js', (route) => {
    appIsBlocked = true;
    return route.abort();
  });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/login');

  // From the server, which does not know the theme.
  await expectHeading(page, 'Welcome');
  expect(appIsBlocked).toBe(true);
  await expect(page.locator('html')).toContainClass('dark');
});

/** Scans the page in light and dark and at the narrowest width that has to work. */
async function expectAccessible(page: Page, [, heading, loaded]: PageRow): Promise<void> {
  await expectHeading(page, heading);
  if (loaded) {
    await expect(page.getByText(loaded).first()).toBeVisible();
  }
  await expect(loaders(page)).toHaveCount(0);

  for (const colorScheme of ['light', 'dark'] as const) {
    await changeSystemTheme(page, colorScheme);
    await expectNoViolations(page);
  }

  await page.setViewportSize({ width: 320, height: 640 });
  await expectNoViolations(page);
  const scrollsSideways = await page.evaluate(() =>
    [document.documentElement, document.querySelector('main')].some(
      (element) => element && element.scrollWidth > element.clientWidth,
    ),
  );
  expect(scrollsSideways, 'scrolls sideways at 320px').toBe(false);
}

/** Progress bars and spinners, also those that are still invisible because the load may be quick. */
function loaders(page: Page): Locator {
  return page
    .getByRole('progressbar', { includeHidden: true })
    .or(page.getByLabel(/^(Loading|Please wait)/));
}

/** The page follows a moment later, and a scan should not start before that. */
async function changeSystemTheme(page: Page, colorScheme: 'light' | 'dark'): Promise<void> {
  await page.emulateMedia({ colorScheme });
  const root = page.locator('html');
  await (colorScheme === 'dark'
    ? expect(root).toContainClass('dark')
    : expect(root).not.toContainClass('dark'));
}

async function expectNoViolations(page: Page, { overlay = false } = {}): Promise<void> {
  const scan = new AxeBuilder({ page });
  // Menus and dialogs open outside the landmarks. Staying inside is a best practice, not WCAG.
  const { violations } = await (overlay ? scan.disableRules('region') : scan).analyze();
  const summary = violations.map(({ id, nodes }) => ({ id, html: nodes.map(({ html }) => html) }));
  expect(summary).toEqual([]);
}
