import { defineConfig, devices } from '@playwright/test';
import { requireIsolatedTestEnvironment } from './src/lib/testEnvironment';

requireIsolatedTestEnvironment();
const baseURL = process.env.PLAYWRIGHT_TEST_BASE_URL ?? 'http://localhost:3000';
if (baseURL !== 'http://localhost:3000' || process.env.APP_URL !== baseURL || process.env.AUTH_URL !== baseURL) {
  throw new Error('E2E must use the local test application at http://localhost:3000.');
}

export default defineConfig({
  testDir: './tests/playwright',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 60000,
  expect: { timeout: 10000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL, trace: 'off', screenshot: 'off', video: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: process.env.CI ? 'npm run start' : 'npm run dev',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120000,
  },
});
