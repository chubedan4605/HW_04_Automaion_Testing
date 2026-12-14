import { defineConfig, devices } from '@playwright/test';

// Ensure local SUT traffic (localhost:3000/5173/5174) bypasses any system/shell HTTP proxy across Chromium, Firefox, and WebKit
delete process.env.http_proxy;
delete process.env.https_proxy;
delete process.env.HTTP_PROXY;
delete process.env.HTTPS_PROXY;
process.env.NO_PROXY = 'localhost,127.0.0.1';

const STUDENT_ID = '23120279';
const RUN_TIMESTAMP_ISO = new Date().toISOString();

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  metadata: {
    'Run by': STUDENT_ID,
    'Executed At (ISO)': RUN_TIMESTAMP_ISO,
    'Runner Banner': `Run by: ${STUDENT_ID} | ${RUN_TIMESTAMP_ISO}`,
    'SUT': 'EShop (FR-01, FR-09, FR-14)',
  },
  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: 'playwright-report',
        open: 'never',
        title: `Run by: ${STUDENT_ID} | ${RUN_TIMESTAMP_ISO} — EShop HW04 Automation Report`,
      },
    ],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        launchOptions: {
          firefoxUserPrefs: {
            'network.proxy.type': 0,
          },
        },
      },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
