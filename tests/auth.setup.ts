import { test as setup } from './fixtures';
import { login, register, User } from './helpers/user';

export const AUTH_FILE = '.auth/user.json';

// Runs once before the other tests.
// Logs in with the user from .env. If that user doesn't exist yet, registers it.
// Then saves the logged-in cookies so other tests start already signed in.
setup('log in (or register) the shared test user', async ({ page }) => {
  const user: User = {
    name: process.env.AE_NAME ?? 'PW Tester',
    email: process.env.AE_EMAIL ?? '',
    password: process.env.AE_PASSWORD ?? '',
  };
  if (!user.email || !user.password) throw new Error('Set AE_EMAIL and AE_PASSWORD in .env');

  const loggedIn = await login(page, user);
  if (!loggedIn) {
    console.log(`User ${user.email} not found. Registering it...`);
    await register(page, user);
  }

  await page.context().storageState({ path: AUTH_FILE });
});
