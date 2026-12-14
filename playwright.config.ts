import { defineConfig, devices } from '@playwright/test';
import { env, runtime } from './config/env';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: runtime.isCI,
  retries: runtime.isCI ? 1 : 0,
  workers: runtime.workers ?? (runtime.isCI ? 2 : undefined),
  timeout: 30_000,
  expect: { timeout: 5_000 },
  outputDir: 'test-results',

  // In CI every job writes a "blob" report; the workflow merges them into one HTML report.
  reporter: runtime.isCI
    ? [['list'], ['blob'], ['junit', { outputFile: 'reports/junit/results.xml' }]]
    : [
        ['list'],
        ['html', { outputFolder: 'reports/html', open: 'never' }],
        ['junit', { outputFile: 'reports/junit/results.xml' }],
      ],

  use: {
    baseURL: env.baseURL,
    testIdAttribute: 'data-testid',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Trace is the main debugging tool; video is recorded only in CI where nobody watches the run.
    video: runtime.isCI ? 'retain-on-failure' : 'off',
    channel: runtime.browserChannel,
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], channel: runtime.browserChannel },
    },
    {
      name: 'mocked',
      testDir: './tests/mocked',
      use: { ...devices['Desktop Chrome'], channel: runtime.browserChannel },
    },
  ],

  // Starts Rolnopol only when APP_PATH points to a checkout of the app.
  // NODE_ENV=test restores the base database state on start and disables rate limiting.
  webServer: runtime.appPath
    ? {
        command: 'npm start',
        cwd: runtime.appPath,
        env: { NODE_ENV: 'test' },
        url: `${env.baseURL}/api/v1/healthcheck`,
        reuseExistingServer: !runtime.isCI,
        timeout: 60_000,
      }
    : undefined,
});
