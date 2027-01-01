import {
  choose,
  confirm,
  expect,
  expectHeading,
  expectMessage,
  field,
  openAs,
  openFromSidebar,
  test,
} from './fixtures';

test('adds a syllabus and comments on it', async ({ page }) => {
  await openAs(page, 'faculty', '/my-files');
  await page.getByRole('link', { name: 'Add syllabus' }).click();
  await field(page, 'Title').fill('Cloud Basics: Day section');
  await choose(page, 'Subject', 'WMAD-202');
  await choose(page, 'School year', 'SY 2026-2027');
  await field(page, 'Description').fill('Topics for each week.');
  await page.getByRole('button', { name: 'Add syllabus' }).click();
  await expectMessage(page, 'Syllabus added.');
  await expectHeading(page, 'Cloud Basics: Day section');
  await expect(page.getByRole('button', { name: 'Set status' })).toHaveCount(0);

  await field(page, 'Add a comment').fill('Ready for review.');
  await page.getByRole('button', { name: 'Post comment' }).click();

  await expectMessage(page, 'Comment posted.');
  await expect(page.getByText('Ready for review.')).toBeVisible();
});

test('edits an approved syllabus, which goes back for review', async ({ page }) => {
  await openAs(page, 'faculty', '/my-files/syllabus-27');
  await expect(page.locator('dl app-status-chip').first()).toHaveText('Approved');
  await page.getByRole('link', { name: 'Edit' }).click();
  await field(page, 'Title').fill('Server-Side Programming: New section');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expectMessage(page, 'Syllabus saved.');
  await expectHeading(page, 'Server-Side Programming: New section');
  await expect(page.locator('dl app-status-chip').first()).toHaveText('Needs review');
  await expect(page.getByText(/^\s*Version 1, replaced/)).toBeVisible();
});

test('deletes a syllabus', async ({ page }) => {
  await openAs(page, 'faculty', '/my-files/syllabus-29');
  await expectHeading(page, 'Interface Design Studio: Evening section');
  await page.getByRole('button', { name: 'Delete' }).click();
  await confirm(page, 'Delete');

  await expectMessage(page, 'Syllabus deleted.');
  await expect(page).toHaveURL('/my-files');
});

test('changes their name everywhere at once', async ({ page }) => {
  await openAs(page, 'faculty', '/account');
  await field(page, 'Full name').fill('Robin Vale');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expectMessage(page, 'Profile saved.');

  await expect(page.getByRole('button', { name: /^Robin Vale .*Account menu$/ })).toBeVisible();
  await openFromSidebar(page, 'My files');
  await page.getByRole('row').nth(1).getByRole('link').click();
  await expect(page.locator('dl').first()).toContainText('Robin Vale');
});

test('marks all notifications as read', async ({ page }) => {
  await openAs(page, 'faculty', '/my-files');
  await page.getByRole('button', { name: 'Notifications, 3 unread' }).click();
  await page.getByRole('menuitem', { name: 'Mark all as read' }).click();

  await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible();
});

for (const path of ['/dashboard', '/syllabi', '/school-years', '/subjects', '/faculty']) {
  test(`is sent from ${path} to their own files`, async ({ page }) => {
    await openAs(page, 'faculty', '/account');
    await page.goto(path);

    await expect(page).toHaveURL('/my-files');
  });
}
