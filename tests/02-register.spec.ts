import { test, expect } from './fixtures';
import { login, register, uniqueUser } from './helpers/user';

// These tests manage their own login, so start logged out.
test.use({ storageState: { cookies: [], origins: [] } });

test('TC-03 register a new user, then delete the account', async ({ page }) => {
  const user = uniqueUser();

  await register(page, user);

  // Clean up so the site doesn't fill up with our test accounts
  await page.getByRole('link', { name: 'Delete Account' }).click();
  await expect(page.getByText(/account deleted!/i)).toBeVisible();
});

test('TC-04 signup with an already registered email shows an error', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('signup-name').fill('Someone');
  await page.getByTestId('signup-email').fill(process.env.AE_EMAIL!); // created by auth.setup
  await page.getByTestId('signup-button').click();

  await expect(page.getByText('Email Address already exist!')).toBeVisible();
});

test('TC-05 login with valid credentials, then logout', async ({ page }) => {
  const ok = await login(page, {
    name: process.env.AE_NAME!,
    email: process.env.AE_EMAIL!,
    password: process.env.AE_PASSWORD!,
  });
  expect(ok).toBe(true);
  await expect(page.getByText(`Logged in as ${process.env.AE_NAME}`)).toBeVisible();

  await page.getByRole('link', { name: 'Logout' }).click();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole('link', { name: 'Signup / Login' })).toBeVisible();
});
