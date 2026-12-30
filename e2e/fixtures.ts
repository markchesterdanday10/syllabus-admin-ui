import { Page, test as base, expect } from '@playwright/test';

export { expect };

/** Mock accounts, by the start of their email address. */
export type Account = 'admin' | 'chair' | 'faculty';

const PASSWORD = 'password123';

export const test = base.extend<{ failOnErrors: undefined }>({
  /** Fails a test when the page reports an error, even if everything looked right. */
  failOnErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', ({ message }) => errors.push(message));
      page.on('console', (message) => {
        // The browser also reports each refused request, which some tests cause on purpose.
        if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) {
          errors.push(message.text());
        }
      });
      await use(undefined);
      expect(errors, 'errors reported by the page').toEqual([]);
    },
    { auto: true },
  ],
});

/** Opens a page by logging in. The mock data starts fresh, and stays until the next page load. */
export async function openAs(page: Page, account: Account, path: string): Promise<void> {
  await page.goto(`/login?returnUrl=${encodeURIComponent(path)}`);
  await logInAs(page, account);
  await expect(page).toHaveURL(path);
}

/** From the login page. */
export async function logInAs(page: Page, account: Account): Promise<void> {
  await field(page, 'Email').fill(`${account}@example.com`);
  await field(page, 'Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
}

export async function logOut(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Log out' }).click();
  await confirm(page, 'Log out');
  await expect(page).toHaveURL('/login');
}

/** A text field. Its label can end in a marker for required fields. */
export function field(page: Page, label: string) {
  return page.getByLabel(new RegExp(`^${label}`));
}

export async function choose(page: Page, label: string, option: string): Promise<void> {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option }).click();
}

/** Follows a link of the sidebar. Loading an address instead would reset the mock data. */
export async function openFromSidebar(page: Page, name: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
  await expectHeading(page, name);
}

export async function expectHeading(page: Page, name: string): Promise<void> {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
}

/** The short message at the bottom of the screen, which screen readers announce. */
export async function expectMessage(page: Page, text: string): Promise<void> {
  await expect(page.locator('[aria-live]').getByText(text, { exact: true })).toBeVisible();
}

/** Answers the open question. */
export async function confirm(page: Page, button: string): Promise<void> {
  await page.getByRole('alertdialog').getByRole('button', { name: button }).click();
}
