import { expect, test } from '@playwright/test';
import { InventoryPage, LoginPage } from '../support/pages';
import { users } from '../support/users';

test.describe('Product sorting', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginAs(users.standard);
    await new InventoryPage(page).expectLoaded();
  });

  test('price low to high is in ascending order', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sort.selectOption('lohi');
    const prices = await inventory.priceValues();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('name Z to A is in descending order', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sort.selectOption('za');
    const names = await inventory.nameValues();
    expect(names).toEqual([...names].sort().reverse());
  });
});
