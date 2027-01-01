import { Page } from '@playwright/test';
import { expect, expectHeading, field, test } from './fixtures';

/** The mock accounts, by the ID that the mock keeps in its session cookie. */
const ADMIN = 'user-01';
const FACULTY = 'user-03';

/** Opens pages as someone who is already signed in, so that the first one comes from the server. */
async function signIn(page: Page, userId: string): Promise<void> {
  await page.context().addCookies([{ name: 'sid', value: userId, url: 'http://localhost' }]);
}

/** Holds back the app, which leaves the page as the server sent it. Returns what lets it start. */
async function holdApp(page: Page): Promise<() => void> {
  let start: () => void = () => undefined;
  const started = new Promise<void>((resolve) => (start = resolve));
  await page.route('**/main.js', async (route) => {
    await started;
    await route.continue();
  });
  return start;
}

/** What the browser itself asks the API for. */
function apiRequests(page: Page): string[] {
  const paths: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith('/api/')) {
      paths.push(pathname);
    }
  });
  return paths;
}

for (const [path, heading, content] of [
  ['/dashboard', 'Dashboard', 'Recently updated syllabi'],
  ['/syllabi?status=approved', 'Syllabi', 'Approved'],
  ['/syllabi/syllabus-11', 'Mobile App Development: Evening section', 'Comments (2)'],
  ['/subjects/subject-01', 'Web Fundamentals', 'WMAD-101'],
  ['/faculty/user-03', 'Sam Torres', 'faculty@example.com'],
]) {
  test(`server sends ${path} with its data, and the app takes it over`, async ({ page }) => {
    await signIn(page, ADMIN);
    const requests = apiRequests(page);
    const startApp = await holdApp(page);

    await page.goto(path, { waitUntil: 'commit' });
    await expectHeading(page, heading);
    await expect(page.locator('main').getByText(content).first()).toBeVisible();
    expect(requests).toEqual([]);

    startApp();
    // Loaded last, once the rest of the page is ready. Nothing else is asked for twice.
    await expect.poll(() => requests).toEqual(['/api/notifications']);
    await expectHeading(page, heading);
    await expect(page.locator('main').getByText(content).first()).toBeVisible();
  });
}

test('server fills in the form of a page', async ({ page }) => {
  await signIn(page, ADMIN);
  const requests = apiRequests(page);
  const startApp = await holdApp(page);
  await page.goto('/subjects/subject-01/edit', { waitUntil: 'commit' });
  await expect(field(page, 'Title')).toHaveValue('Web Fundamentals');

  await field(page, 'Title').fill('Typed early');
  startApp();
  await expect.poll(() => requests).toEqual(['/api/notifications']);

  await expect(field(page, 'Title')).toHaveValue('Typed early');
  await expect(field(page, 'Course code')).toHaveValue('WMAD-101');
});

test('login keeps what was typed and sent before the app started', async ({ page }) => {
  const startApp = await holdApp(page);
  await page.goto('/login', { waitUntil: 'commit' });
  await field(page, 'Email').fill('admin@example.com');
  await field(page, 'Password').fill('password123');
  await field(page, 'Password').press('Enter');
  // Without the app, a browser would send the password in the address.
  expect(new URL(page.url()).search).toBe('');

  startApp();
  await expectHeading(page, 'Dashboard');
});

for (const [who, userId, path, target] of [
  ['a visitor', null, '/subjects?page=2', '/login?returnUrl=%2Fsubjects%3Fpage%3D2'],
  ['faculty', FACULTY, '/dashboard', '/my-files'],
  ['an administrator', ADMIN, '/login', '/dashboard'],
  ['an administrator', ADMIN, '/', '/dashboard'],
  ['someone with an old session', 'gone', '/account', '/login?returnUrl=%2Faccount'],
] as const) {
  test(`server sends ${who} from ${path} to ${target}`, async ({ page }) => {
    if (userId) {
      await signIn(page, userId);
    }
    const response = await page.request.get(path, { maxRedirects: 0 });

    expect(response.status()).toBe(302);
    expect(response.headers()['location']).toBe(target);
    expect(response.headers()['cache-control']).toBe('no-store');
  });
}

test('server lets nothing store a page, and answers 404 for an unknown one', async ({ page }) => {
  await signIn(page, ADMIN);
  const known = await page.request.get('/account');
  expect(known.status()).toBe(200);
  expect(known.headers()['cache-control']).toBe('no-store');

  const unknown = await page.request.get('/no-such-page');
  expect(unknown.status()).toBe(404);
  expect(await unknown.text()).toContain('Page not found');
});
