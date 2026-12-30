import { choose, expect, expectHeading, field, logInAs, logOut, openAs, test } from './fixtures';

test('asks to log in, then opens the page that was asked for', async ({ page }) => {
  await page.goto('/syllabi?status=approved');
  await expectHeading(page, 'Welcome');

  await logInAs(page, 'admin');

  await expect(page).toHaveURL('/syllabi?status=approved');
  await expectHeading(page, 'Syllabi');
});

test('refuses a wrong password', async ({ page }) => {
  await page.goto('/login');
  await field(page, 'Email').fill('admin@example.com');
  await field(page, 'Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page.getByRole('alert')).not.toBeEmpty();
  await expect(page).toHaveURL('/login');
});

test('keeps the session on reload and ends it on logout', async ({ page }) => {
  await openAs(page, 'faculty', '/my-files');
  await page.reload();
  await expectHeading(page, 'My files');

  await logOut(page);
  await page.goto('/my-files');

  await expect(page).toHaveURL('/login?returnUrl=%2Fmy-files');
});

test('signs up a new faculty member', async ({ page }) => {
  await page.goto('/signup');
  await field(page, 'Employee ID').fill('EMP-9001');
  await field(page, 'Full name').fill('Noor Haddad');
  await field(page, 'Email').fill('noor@example.com');
  await choose(page, 'Department', 'Business Analytics');
  await field(page, 'Password').fill('a-long-password');
  await field(page, 'Confirm password').fill('a-long-password');
  await page.getByRole('button', { name: 'Sign up' }).click();

  await expectHeading(page, 'My files');
  await expect(page.getByText('No syllabi yet')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText([
    /My files/,
    /Account/,
  ]);
});
