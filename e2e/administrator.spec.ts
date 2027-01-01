import {
  choose,
  confirm,
  expect,
  expectHeading,
  expectMessage,
  field,
  openAs,
  test,
} from './fixtures';

test('goes from a dashboard total to the syllabi it counts', async ({ page }) => {
  await openAs(page, 'admin', '/dashboard');
  const row = page
    .getByRole('table', { name: 'Syllabi by status' })
    .getByRole('row', { name: 'Needs review' });
  await expect(row.getByRole('cell')).toHaveText('7');

  await row.getByRole('link').click();

  await expect(page).toHaveURL('/syllabi?status=needs-review');
  // The header and seven syllabi.
  await expect(page.getByRole('row')).toHaveCount(8);
});

test('adds, edits and deletes a subject', async ({ page }) => {
  await openAs(page, 'admin', '/subjects');
  await page.getByRole('link', { name: 'Add subject' }).click();
  await field(page, 'Course code').fill('WMAD-401');
  await field(page, 'Title').fill('Cloud Basics');
  await field(page, 'Credit units').fill('3');
  await field(page, 'Description').fill('Hosting and deployment.');
  await page.getByRole('button', { name: 'Add subject' }).click();
  await expectMessage(page, 'Subject added.');
  await expectHeading(page, 'Cloud Basics');

  await page.getByRole('link', { name: 'Edit' }).click();
  await field(page, 'Title').fill('Cloud Hosting');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expectMessage(page, 'Subject saved.');
  await expectHeading(page, 'Cloud Hosting');

  await page.getByRole('button', { name: 'Delete' }).click();
  await confirm(page, 'Delete');
  await expectMessage(page, 'Subject deleted.');
  await expect(page).toHaveURL('/subjects');
  await expect(page.getByRole('link', { name: 'Cloud Hosting' })).toHaveCount(0);
});

test('cannot delete a subject that a syllabus uses', async ({ page }) => {
  await openAs(page, 'admin', '/subjects/subject-01');
  await page.getByRole('button', { name: 'Delete' }).click();
  await confirm(page, 'Delete');

  await expectMessage(page, 'This subject is still used by a syllabus.');
  await expectHeading(page, 'Web Fundamentals');
});

test('adds a school year, named after its dates', async ({ page }) => {
  await openAs(page, 'admin', '/school-years/new');
  await field(page, 'Start date').fill('2028-08-07');
  await field(page, 'End date').fill('2029-05-25');
  await page.getByRole('button', { name: 'Add school year' }).click();

  await expectMessage(page, 'School year added.');
  await expect(page.getByRole('link', { name: 'SY 2028-2029' })).toBeVisible();
});

test('gives a faculty member another role', async ({ page }) => {
  await openAs(page, 'admin', '/faculty/user-07');
  await expectHeading(page, 'Taylor Quinn');
  await page.getByRole('link', { name: 'Edit' }).click();
  await choose(page, 'Role', 'Area Chair');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expectMessage(page, 'Faculty member saved.');
  await expectHeading(page, 'Taylor Quinn');
  await expect(page.locator('dl')).toContainText('Area Chair');
});

test('exports the syllabi that match the filters', async ({ page }) => {
  await openAs(page, 'admin', '/syllabi?status=needs-revisions');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();

  expect((await download).suggestedFilename()).toMatch(/^syllabi.*\.csv$/);
});

test('goes back with the breadcrumb, also on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openAs(page, 'admin', '/faculty/user-03/edit');
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
  const header = await page.getByRole('banner').boundingBox();
  const shown = await breadcrumb.boundingBox();
  expect(shown?.height, 'fits in the header').toBeLessThan(header?.height ?? 0);

  await breadcrumb.getByRole('link', { name: 'Faculty member', exact: true }).click();
  await expect(page).toHaveURL('/faculty/user-03');
  await breadcrumb.getByRole('link', { name: 'Faculty', exact: true }).click();
  await expect(page).toHaveURL('/faculty');
});
