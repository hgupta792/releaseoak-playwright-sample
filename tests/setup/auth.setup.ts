import { test as setup } from '../../src/fixtures';
import { demoUsers, faultyUsers, authFile } from '../../src/data/users';

/**
 * Logs in once per account and saves the session to .auth/<user>.json.
 * UI tests start already logged in, which keeps them fast and focused:
 * only the login tests themselves go through the login form.
 */
for (const user of [demoUsers.standard, ...faultyUsers]) {
  setup(`authenticate as ${user}`, async ({ page, loginPage, inventory }) => {
    await loginPage.open();
    await loginPage.loginAs(user);
    await inventory.expectLoaded();
    await page.context().storageState({ path: authFile(user) });
  });
}
