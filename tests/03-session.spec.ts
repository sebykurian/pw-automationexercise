import { test, expect } from './fixtures';

// Uses the saved session from auth.setup.ts: no login steps needed.
test('TC-06 saved session opens the site already logged in', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(`Logged in as ${process.env.AE_NAME}`)).toBeVisible();
});
