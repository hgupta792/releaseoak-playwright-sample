import { test as base } from '@playwright/test';
import { BookingApi } from '../api/BookingApi';
import { demoUsers, type DemoUser } from '../data/users';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

type Options = {
  /** Which shop account the UI tests run as. Set per project in playwright.config.ts. */
  demoUser: DemoUser;
};

type Fixtures = {
  loginPage: LoginPage;
  inventory: InventoryPage;
  cart: CartPage;
  checkout: CheckoutPage;
  /** Shop already open on the product list, using the saved login session. */
  shop: InventoryPage;
  /** Booking API client. Anything a test creates is deleted afterwards. */
  bookingApi: BookingApi;
};

/**
 * Every spec imports `test` from here instead of from @playwright/test.
 * Tests ask for what they need (`shop`, `checkout`, `bookingApi`) and get it
 * ready to use, so no spec repeats setup or teardown code.
 */
export const test = base.extend<Fixtures & Options>({
  demoUser: [demoUsers.standard, { option: true }],

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventory: async ({ page }, use) => use(new InventoryPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),

  shop: async ({ inventory }, use) => {
    await inventory.open();
    await use(inventory);
  },

  bookingApi: async ({ request }, use) => {
    const api = new BookingApi(request);
    await use(api);
    await api.cleanUp();
  },
});

export { expect } from '@playwright/test';
