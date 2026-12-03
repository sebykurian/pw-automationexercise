import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';                       // loads .env into process.env

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 2,                      // public site rate-limits; keep traffic low
  retries: 1,                      // one retry for "heavy load" responses from the site
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'https://automationexercise.com',
    testIdAttribute: 'data-qa',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // 1) runs first: logs in (or registers) and saves the session
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    // 2) all specs: start logged in using the saved session
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
});
