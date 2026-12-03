import { test, expect } from './fixtures';
import { clearCart, rupees } from './helpers/cart';
import { MEN_TSHIRT as P } from '../test-data/products';

// Runs logged in (saved session). The cart lives on the account, and other specs
// may touch it later, so the tests in this file run one after another.
test.describe.configure({ mode: 'serial' });

test.beforeEach(async ({ page }) => {
  await clearCart(page);
});

test('TC-07 search finds the Men Tshirt', async ({ page }) => {
  await page.goto('/products');
  await page.locator('#search_product').fill(P.searchTerm);
  await page.locator('#submit_search').click();

  await expect(page.getByRole('heading', { name: 'Searched Products' })).toBeVisible();
  const card = page.locator('.productinfo').filter({ hasText: P.name });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText(`Rs. ${P.price}`);
});

test('TC-08 product page shows the correct details', async ({ page }) => {
  await page.goto(`/products?search=${encodeURIComponent(P.searchTerm)}`);
  await page
    .locator('.product-image-wrapper')
    .filter({ hasText: P.name })
    .getByRole('link', { name: 'View Product' })
    .click();

  await expect(page).toHaveURL(new RegExp(`/product_details/${P.id}$`));
  const info = page.locator('.product-information');
  await expect(info.locator('h2')).toHaveText(P.name);
  await expect(info).toContainText(`Category: ${P.category}`);
  await expect(info).toContainText(`Rs. ${P.price}`);
  await expect(info).toContainText(`Availability: ${P.availability}`);
  await expect(info).toContainText(`Condition: ${P.condition}`);
  await expect(info).toContainText(`Brand: ${P.brand}`);
});

test('TC-09 add quantity 3 to cart and verify price x quantity = total', async ({ page }) => {
  const qty = 3;
  await page.goto(`/product_details/${P.id}`);

  await test.step('set quantity and add to cart', async () => {
    await page.locator('#quantity').fill(String(qty));
    await page.locator('.product-information').getByRole('button', { name: 'Add to cart' }).click();

    const modal = page.locator('#cartModal');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Added!');
    await modal.getByRole('link', { name: 'View Cart' }).click();
  });

  await test.step('verify the cart row', async () => {
    await expect(page).toHaveURL(/\/view_cart/);
    const row = page.locator(`#product-${P.id}`);
    await expect(row.locator('.cart_description')).toContainText(P.name);
    await expect(row.locator('.cart_description')).toContainText(P.category);
    await expect(row.locator('.cart_price')).toHaveText(`Rs. ${P.price}`);
    await expect(row.locator('.cart_quantity')).toHaveText(String(qty));

    // Don't just trust the page's total: calculate it ourselves
    const total = rupees(await row.locator('.cart_total_price').innerText());
    expect(total).toBe(P.price * qty);
  });

  await test.step('remove the item and verify the cart is empty', async () => {
    await page.locator(`#product-${P.id} .cart_quantity_delete`).click();
    await expect(page.locator(`#product-${P.id}`)).toHaveCount(0);
    await expect(page.getByText('Cart is empty!')).toBeVisible();
  });
});
