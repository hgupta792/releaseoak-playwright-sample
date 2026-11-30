import { expect, test } from '@playwright/test';
import { InventoryPage, LoginPage } from '../support/pages';
import { users } from '../support/users';

test.describe('Login', () => {
  test('a standard user reaches the product list', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginAs(users.standard);
    await new InventoryPage(page).expectLoaded();
  });

  test('a locked-out user sees a clear error and stays on login', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginAs(users.lockedOut);
    await expect(login.error).toContainText('locked out');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('a wrong password is rejected', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.loginAs(users.standard, 'not-the-password');
    await expect(login.error).toContainText('do not match');
  });

  test('the product list cannot be opened without logging in', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(new LoginPage(page).error).toContainText('only access');
  });
});
