import { defineConfig, devices } from '@playwright/test';

const isCi = !!process.env['CI'];

/** Browser tests. They use the development server, because only that has the mock API. */
export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: isCi,
  // One retry keeps a slow moment in CI from failing a pull request. The report marks it as flaky.
  retries: isCi ? 1 : 0,
  // Each worker is a browser of its own, so more of them can run a laptop out of memory.
  workers: isCi ? 2 : 4,
  reporter: isCi ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    actionTimeout: 10_000,
    baseURL: 'http://localhost:4200',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm start',
    url: 'http://localhost:4200',
    reuseExistingServer: !isCi,
    timeout: 120_000,
  },
});
