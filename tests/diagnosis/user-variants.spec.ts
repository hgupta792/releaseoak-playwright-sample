import { expect, test } from '@playwright/test';
import { CheckoutFlow, InventoryPage, LoginPage } from '../support/pages';
import { users, type DemoUser } from '../support/users';

/**
 * Diagnosis run: the same release-critical journeys, executed as each of Sauce Demo's
 * deliberately faulty accounts. A failure here is a FINDING about the application
 * (classified in FINDINGS.md), not a broken test. Never gates CI.
 */
const variants: DemoUser[] = [
  users.standard, // control: should pass everything
  users.problem,
  users.performanceGlitch,
  users.error,
  users.visual,
];

for (const user of variants) {
  test.describe(`as ${user}`, () => {
    test.beforeEach(async ({ page }) => {
      const login = new LoginPage(page);
      await login.open();
      await login.loginAs(user);
      // Web-first wait: tolerates a slow login without a fixed sleep.
      await new InventoryPage(page).expectLoaded();
    });

    test('product images are distinct', async ({ page }) => {
      const srcs = await page.locator('img.inventory_item_img').evaluateAll((imgs) =>
        imgs.map((i) => (i as HTMLImageElement).getAttribute('src')),
      );
      expect(new Set(srcs).size, `distinct images: ${JSON.stringify(srcs)}`).toBe(srcs.length);
    });

    test('price low to high sorts the list', async ({ page }) => {
      const inventory = new InventoryPage(page);
      await inventory.sort.selectOption('lohi');
      const prices = await inventory.priceValues();
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    });

    test('add then remove leaves an empty cart', async ({ page }) => {
      const inventory = new InventoryPage(page);
      await inventory.addToCart('sauce-labs-backpack');
      await expect(inventory.cartBadge).toHaveText('1');
      await page.getByTestId('remove-sauce-labs-backpack').click();
      await expect(inventory.cartBadge).toHaveCount(0);
    });

    test('checkout completes with correct totals', async ({ page }) => {
      const inventory = new InventoryPage(page);
      await inventory.addToCart('sauce-labs-backpack');
      const checkout = new CheckoutFlow(page);
      await checkout.startFromCart();
      await checkout.fillDetails();
      await expect(page).toHaveURL(/checkout-step-two/);
      const { itemTotal, tax, total } = await checkout.summary();
      expect(itemTotal).toBeCloseTo(29.99, 2);
      expect(total).toBeCloseTo(itemTotal + tax, 2);
      await checkout.finish();
      await expect(checkout.completeHeader()).toHaveText(/thank you for your order/i);
    });
  });
}
