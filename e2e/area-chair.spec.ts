import {
  expect,
  expectHeading,
  expectMessage,
  logInAs,
  logOut,
  openAs,
  openFromSidebar,
  test,
} from './fixtures';

test('sets a status, which the author hears about', async ({ page }) => {
  await openAs(page, 'chair', '/syllabi/syllabus-20');
  await expectHeading(page, 'Web Fundamentals: Evening section');
  await page.getByRole('button', { name: 'Set status' }).click();
  await page.getByRole('menuitemradio', { name: 'Approved' }).click();
  await expectMessage(page, 'Status set to Approved.');

  await logOut(page);
  await logInAs(page, 'faculty');
  await page.getByRole('button', { name: 'Notifications, 4 unread' }).click();
  await page.getByRole('menuitem', { name: 'Web Fundamentals: Evening section' }).click();

  await expect(page).toHaveURL('/my-files/syllabus-20');
  await expect(page.getByRole('button', { name: 'Notifications, 3 unread' })).toBeVisible();
});

test('only sees faculty of their own department', async ({ page }) => {
  await openAs(page, 'chair', '/faculty');
  // The header and five people.
  await expect(page.getByRole('row')).toHaveCount(6);

  await page.goto('/faculty/user-09');

  await expect(page.getByRole('alert')).toContainText('You do not have permission');
});

test('reads the lists without changing them', async ({ page }) => {
  await openAs(page, 'chair', '/syllabi');
  for (const name of ['Syllabi', 'School years', 'Subjects', 'Faculty']) {
    await openFromSidebar(page, name);
    await expect(page.getByRole('row').nth(1)).toBeVisible();
    await expect(page.getByRole('link', { name: /^Add/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Export CSV' })).toHaveCount(0);
  }
});

for (const path of [
  '/subjects/new',
  '/school-years/new',
  '/syllabi/new',
  '/faculty/user-03/edit',
]) {
  test(`is sent from ${path} to the dashboard`, async ({ page }) => {
    await openAs(page, 'chair', '/account');
    await page.goto(path);

    await expect(page).toHaveURL('/dashboard');
  });
}
