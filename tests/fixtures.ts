import { test as base, expect } from '@playwright/test';

// Our own `test`: same as Playwright's, but every page blocks ad hosts automatically.
// Specs import { test, expect } from './fixtures' instead of '@playwright/test'.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/(googlesyndication|doubleclick|googleadservices|adservice\.google)/, (route) =>
      route.abort(),
    );
    await use(page);
  },
});

export { expect };
