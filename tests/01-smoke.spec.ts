import { test, expect } from './fixtures';

// Smoke tests run logged out.
test.use({ storageState: { cookies: [], origins: [] } });

test('TC-01 home page loads', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Automation Exercise/);
  await expect(page.getByRole('link', { name: 'Signup / Login' })).toBeVisible();
});

test('TC-02 login with wrong credentials shows an error', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Signup / Login' }).click();

  await expect(page.getByRole('heading', { name: 'Login to your account' })).toBeVisible();

  await page.getByTestId('login-email').fill('nobody_12345@example.com');
  await page.getByTestId('login-password').fill('WrongPassword!');
  await page.getByTestId('login-button').click();

  await expect(page.getByText('Your email or password is incorrect!')).toBeVisible();
});
