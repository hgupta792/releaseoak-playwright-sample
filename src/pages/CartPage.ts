import type { Locator, Page } from '@playwright/test';
import { parseMoney } from '../utils/money';

export class CartPage {
  readonly items: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async priceOf(name: string): Promise<number> {
    const item = this.items.filter({ hasText: name });
    return parseMoney(await item.getByTestId('inventory-item-price').innerText());
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
