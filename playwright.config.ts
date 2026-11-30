import { defineConfig, devices } from '@playwright/test';

/**
 * Two kinds of run:
 * - "regression": the checks that gate a release. Must be green.
 * - "diagnosis": the same journeys run as the demo app's deliberately faulty users.
 *   Failures here are findings about the application, not test failures. They never gate CI.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],
  use: {
    baseURL: process.env.WEB_URL ?? 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'regression-ui',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'regression-api',
      testDir: './tests/api',
      use: { baseURL: process.env.API_URL ?? 'https://restful-booker.herokuapp.com' },
    },
    {
      name: 'diagnosis',
      testDir: './tests/diagnosis',
      retries: 0,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
