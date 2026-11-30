import { aShopper } from '../../src/data/builders';
import { expect, test } from '../../src/fixtures';
import { sumMoney } from '../../src/utils/money';

const BACKPACK = 'Sauce Labs Backpack';
const T_SHIRT = 'Sauce Labs Bolt T-Shirt';

/** Risk: lost orders, wrong charges, bad order data. */
test.describe('Checkout', () => {
  test(
    'A customer buys two items and pays the item total plus tax',
    { tag: ['@critical', '@journey'] },
    async ({ shop, cart, checkout }) => {
      const listed = [await shop.priceOf(BACKPACK), await shop.priceOf(T_SHIRT)];
      await shop.add(BACKPACK);
      await shop.add(T_SHIRT);
      await expect(shop.cartBadge).toHaveText('2');

      await shop.openCart();
      await cart.checkout();
      await checkout.enterDetails(aShopper());

      const { itemTotal, tax, total } = await checkout.totals();
      expect(itemTotal, 'item total = sum of listed prices').toBe(sumMoney(listed));
      expect(total, 'total = item total + tax').toBe(sumMoney([itemTotal, tax]));

      await checkout.finish();
      await expect(checkout.completeHeader).toHaveText(/thank you for your order/i);
      await expect(shop.cartBadge).toBeHidden();
    },
  );

  test(
    'Checkout stops when the postal code is missing',
    { tag: ['@journey'] },
    async ({ page, shop, cart, checkout }) => {
      await shop.add(BACKPACK);
      await shop.openCart();
      await cart.checkout();
      await checkout.enterDetails(aShopper({ postalCode: '' }));

      await expect(checkout.error).toContainText('Postal Code is required');
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    },
  );

  test(
    'The customer is charged the price shown on the product list',
    { tag: ['@critical', '@journey'] },
    async ({ shop, cart, checkout }) => {
      const listedPrice = await shop.priceOf(BACKPACK);
      await shop.add(BACKPACK);
      await shop.openCart();
      expect(await cart.priceOf(BACKPACK), 'cart price = listed price').toBe(listedPrice);

      await cart.checkout();
      await checkout.enterDetails(aShopper());
      const { itemTotal } = await checkout.totals();
      expect(itemTotal, 'charged price = listed price').toBe(listedPrice);
    },
  );
});
