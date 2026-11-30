import { expect, type Locator, type Page } from '@playwright/test';
import type { Shopper } from '../data/builders';
import { parseMoney } from './money';

/** Checkout is three screens: your details, overview, complete. */
export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.error = page.getByTestId('error');
    this.finishButton = page.getByTestId('finish');
    this.completeHeader = page.getByTestId('complete-header');
  }

  async enterDetails(shopper: Shopper): Promise<void> {
    await this.firstName.fill(shopper.firstName);
    await this.lastName.fill(shopper.lastName);
    await this.postalCode.fill(shopper.postalCode);
    await this.continueButton.click();
  }

  /** Overview screen totals, read only once the overview is really showing. */
  async totals(): Promise<{ itemTotal: number; tax: number; total: number }> {
    await expect(this.page).toHaveURL(/checkout-step-two\.html/);
    const read = async (testId: string) => parseMoney(await this.page.getByTestId(testId).innerText());
    return {
      itemTotal: await read('subtotal-label'),
      tax: await read('tax-label'),
      total: await read('total-label'),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
