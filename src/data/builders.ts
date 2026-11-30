import type { BookingPayload } from '../api/booking.schema';

export interface Shopper {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Checkout details for a shopper. Override any field per test. */
export const aShopper = (overrides: Partial<Shopper> = {}): Shopper => ({
  firstName: 'Asha',
  lastName: 'Verma',
  postalCode: '302001',
  ...overrides,
});

/** A valid booking with a unique surname, so parallel tests never collide. */
export const aBooking = (overrides: Partial<BookingPayload> = {}): BookingPayload => ({
  firstname: 'Asha',
  lastname: `Verma-${crypto.randomUUID().slice(0, 8)}`,
  totalprice: 180,
  depositpaid: true,
  bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
  additionalneeds: 'Breakfast',
  ...overrides,
});
