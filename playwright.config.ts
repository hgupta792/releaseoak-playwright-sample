import { defineConfig, devices } from '@playwright/test';
import { settings } from './src/config/settings';
import { authFile, demoUsers, faultyUsers, type DemoUser } from './src/data/users';

/**
 * Two runs, one suite:
 * - Regression (`npm test`): ui + api projects. Must be green; gates every pull request.
 * - Findings (`npm run test:findings`): the same customer journeys (@journey) replayed
 *   as each deliberately faulty demo account. Known defects (src/data/known-defects.ts)
 *   are marked expected-to-fail, so this run is green until the app changes.
 */
const CI = !!process.env.CI;

export default defineConfig<{ demoUser: DemoUser }>({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],
  use: {
    baseURL: settings.WEB_URL,
    testIdAttribute: 'data-test',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Regression
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
      grep: new RegExp(demoUsers.standard),
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: authFile(demoUsers.standard) },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: settings.API_URL,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },

    // Findings
    {
      name: 'findings-setup',
      testMatch: /auth\.setup\.ts/,
      grepInvert: new RegExp(demoUsers.standard),
    },
    ...faultyUsers.map((user) => ({
      name: `findings-${user}`,
      testDir: './tests/ui',
      grep: /@journey/,
      dependencies: ['findings-setup'],
      retries: 0,
      use: {
        ...devices['Desktop Chrome'],
        demoUser: user,
        storageState: authFile(user),
        screenshot: 'on' as const,
        video: 'on' as const,
        trace: 'on' as const,
      },
    })),
  ],
});
