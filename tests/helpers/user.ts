import { Page, expect } from '@playwright/test';

export type User = {
  name: string;
  email: string;
  password: string;
};

/** A brand-new user with a unique email, for tests that create and delete an account. */
export function uniqueUser(): User {
  const id = Date.now();
  return { name: `PW User ${id}`, email: `pw_user_${id}@example.com`, password: 'Test@12345' };
}

/** Logs in from the /login page. Returns true if it worked, false if credentials were rejected. */
export async function login(page: Page, user: User): Promise<boolean> {
  await page.goto('/login');
  await page.getByTestId('login-email').fill(user.email);
  await page.getByTestId('login-password').fill(user.password);
  await page.getByTestId('login-button').click();

  const loggedIn = page.getByText(/Logged in as/i);
  const error = page.getByText('Your email or password is incorrect!');
  const overloaded = page.getByRole('heading', { name: /under heavy load/i });

  // Wait for whichever of the three outcomes appears first
  await expect(loggedIn.or(error).or(overloaded)).toBeVisible({ timeout: 20_000 });

  if (await overloaded.isVisible()) {
    throw new Error('automationexercise.com is overloaded ("queue full"). Not a test bug: rerun later.');
  }
  return loggedIn.isVisible();
}

/** Registers a user through the full signup form and ends logged in. */
export async function register(page: Page, user: User): Promise<void> {
  await page.goto('/login');
  await page.getByTestId('signup-name').fill(user.name);
  await page.getByTestId('signup-email').fill(user.email);
  await page.getByTestId('signup-button').click();

  // Step 2: account information
  await expect(page.getByText(/enter account information/i)).toBeVisible();
  await page.getByLabel('Mr.').check();
  await page.getByTestId('password').fill(user.password);
  await page.getByTestId('days').selectOption('15');
  await page.getByTestId('months').selectOption('6');      // June
  await page.getByTestId('years').selectOption('1985');
  await page.getByLabel('Sign up for our newsletter!').check();

  // Step 3: address information
  await page.getByTestId('first_name').fill('PW');
  await page.getByTestId('last_name').fill('Tester');
  await page.getByTestId('company').fill('QA Practice Inc');
  await page.getByTestId('address').fill('123 Test Street');
  await page.getByTestId('country').selectOption('United States');
  await page.getByTestId('state').fill('California');
  await page.getByTestId('city').fill('San Jose');
  await page.getByTestId('zipcode').fill('95112');
  await page.getByTestId('mobile_number').fill('4085550100');
  await page.getByTestId('create-account').click();

  // Step 4: confirmation
  await expect(page.getByText(/account created!/i)).toBeVisible();
  await page.getByTestId('continue-button').click();
  await expect(page.getByText(`Logged in as ${user.name}`)).toBeVisible();
}
