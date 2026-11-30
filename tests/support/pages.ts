import { expect, type Locator, type Page } from '@playwright/test';
import { DEMO_PASSWORD, shopper, type DemoUser } from './users';

/** Small page objects: one place to change a locator when the UI changes. */

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByTestId('username');
    this.password = page.getByTestId('password');
    this.submit = page.getByTestId('login-button');
    this.error = page.getByTestId('error');
  }

  async open() {
    await this.page.goto('/');
  }

  async loginAs(user: DemoUser | string, password = DEMO_PASSWORD) {
    await this.username.fill(user);
    await this.password.fill(password);
    await this.submit.click();
  }
}

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly prices: Locator;
  readonly names: Locator;
  readonly sort: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.prices = page.getByTestId('inventory-item-price');
    this.names = page.getByTestId('inventory-item-name');
    this.sort = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  /** Web-first assertion: waits for the page instead of sleeping a fixed time. */
  async expectLoaded() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.title).toHaveText('Products');
  }

  async addToCart(productSlug: string) {
    await this.page.getByTestId(`add-to-cart-${productSlug}`).click();
  }

  async priceValues(): Promise<number[]> {
    const texts = await this.prices.allTextContents();
    return texts.map((t) => Number(t.replace('$', '')));
  }

  async nameValues(): Promise<string[]> {
    return this.names.allTextContents();
  }
}

export class CheckoutFlow {
  constructor(private readonly page: Page) {}

  async startFromCart() {
    await this.page.getByTestId('shopping-cart-link').click();
    await this.page.getByTestId('checkout').click();
  }

  async fillDetails(details = shopper) {
    await this.page.getByTestId('firstName').fill(details.firstName);
    await this.page.getByTestId('lastName').fill(details.lastName);
    await this.page.getByTestId('postalCode').fill(details.postalCode);
    await this.page.getByTestId('continue').click();
  }

  /** Reads "Item total: $X", "Tax: $Y", "Total: $Z" from the overview page. */
  async summary() {
    const money = async (testId: string) => {
      const text = await this.page.getByTestId(testId).innerText();
      return Number(text.replace(/[^0-9.]/g, ''));
    };
    return {
      itemTotal: await money('subtotal-label'),
      tax: await money('tax-label'),
      total: await money('total-label'),
    };
  }

  async finish() {
    await this.page.getByTestId('finish').click();
  }

  completeHeader() {
    return this.page.getByTestId('complete-header');
  }
}
