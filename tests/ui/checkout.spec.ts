import { expect, test } from '@playwright/test';
import { CheckoutFlow, InventoryPage, LoginPage } from '../support/pages';
import { users } from '../support/users';

test.describe('Cart and checkout', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginAs(users.standard);
    await new InventoryPage(page).expectLoaded();
  });

  test('cart badge counts the items added', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addToCart('sauce-labs-backpack');
    await expect(inventory.cartBadge).toHaveText('1');
    await inventory.addToCart('sauce-labs-bike-light');
    await expect(inventory.cartBadge).toHaveText('2');
  });

  test('a shopper can buy two items and the totals add up', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addToCart('sauce-labs-backpack'); // $29.99
    await inventory.addToCart('sauce-labs-bolt-t-shirt'); // $15.99

    const checkout = new CheckoutFlow(page);
    await checkout.startFromCart();
    await checkout.fillDetails();

    const { itemTotal, tax, total } = await checkout.summary();
    expect(itemTotal).toBeCloseTo(29.99 + 15.99, 2);
    expect(total).toBeCloseTo(itemTotal + tax, 2);

    await checkout.finish();
    await expect(checkout.completeHeader()).toHaveText(/thank you for your order/i);
    await expect(inventory.cartBadge).toHaveCount(0);
  });

  test('checkout requires a postal code', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addToCart('sauce-labs-onesie');
    const checkout = new CheckoutFlow(page);
    await checkout.startFromCart();
    await page.getByTestId('firstName').fill('Asha');
    await page.getByTestId('lastName').fill('Verma');
    await page.getByTestId('continue').click();
    await expect(page.getByTestId('error')).toContainText('Postal Code is required');
  });
});
