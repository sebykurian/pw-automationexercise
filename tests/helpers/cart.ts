import { Page, expect } from '@playwright/test';

/** "Rs. 1200" -> 1200 */
export function rupees(text: string): number {
  return Number(text.replace(/[^0-9]/g, ''));
}

/** Empties the cart so each run starts clean (the cart is saved on the user's account). */
export async function clearCart(page: Page): Promise<void> {
  await page.goto('/view_cart');
  const deleteButtons = page.locator('.cart_quantity_delete');
  let count = await deleteButtons.count();
  while (count > 0) {
    await deleteButtons.first().click();
    await expect(deleteButtons).toHaveCount(count - 1); // wait until that row is gone
    count--;
  }
}
