import { expect, type Locator, type Page } from '@playwright/test';
import { parseMoney } from './money';

export class InventoryPage {
  readonly title: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  async open(): Promise<void> {
    await this.page.goto('/inventory.html');
    await this.expectLoaded();
  }

  /** Web-first: waits until the page is really ready, no fixed sleeps. */
  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.title).toHaveText('Products');
  }

  private product(name: string): Locator {
    return this.page.getByTestId('inventory-item').filter({ hasText: name });
  }

  async priceOf(name: string): Promise<number> {
    return parseMoney(await this.product(name).getByTestId('inventory-item-price').innerText());
  }

  async add(name: string): Promise<void> {
    await this.product(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
