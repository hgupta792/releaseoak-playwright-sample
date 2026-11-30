import { settings } from '../../src/config/settings';
import { demoUsers } from '../../src/data/users';
import { expect, test } from '../../src/fixtures';

/** Risk: customers can't get in, or the wrong people can. */
test.describe('Login', () => {
  // These tests are about logging in, so they start without the saved session.
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'A customer can log in and sees the products within the time limit',
    { tag: ['@smoke', '@journey'] },
    async ({ loginPage, inventory, demoUser }) => {
      await loginPage.open();

      const started = Date.now();
      await loginPage.loginAs(demoUser);
      await inventory.expectLoaded();
      const elapsed = Date.now() - started;

      expect(elapsed, `login took ${elapsed} ms`).toBeLessThan(settings.LOGIN_BUDGET_MS);
    },
  );

  const refusals = [
    { scenario: 'a locked-out account', user: demoUsers.lockedOut, password: settings.WEB_PASSWORD, message: 'this user has been locked out' },
    { scenario: 'a wrong password', user: demoUsers.standard, password: 'not-the-password', message: 'do not match any user' },
  ];

  for (const { scenario, user, password, message } of refusals) {
    test(`Login is refused for ${scenario}, with a clear message`, async ({ page, loginPage }) => {
      await loginPage.open();
      await loginPage.loginAs(user, password);

      await expect(loginPage.error).toContainText(message);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }
});
