import { bookingSchema, tokenSchema } from '../../src/api/booking.schema';
import { aBooking } from '../../src/data/builders';
import { expect, test } from '../../src/fixtures';

/**
 * Risk: bookings are lost, changed by the wrong person, or returned in a shape
 * the front end can't read. Every test creates its own booking and the
 * `bookingApi` fixture deletes it afterwards, so tests run in any order, in parallel.
 */
test.describe('Booking API', () => {
  test('A new booking can be read back unchanged, in the agreed format', { tag: '@smoke' }, async ({ bookingApi }) => {
    const payload = aBooking();
    const { bookingid } = await bookingApi.create(payload);

    const res = await bookingApi.getById(bookingid);

    expect(await bookingApi.expectJson(res, bookingSchema)).toEqual(payload);
  });

  test('A logged-in user can change the price of a booking', async ({ bookingApi }) => {
    const payload = aBooking();
    const { bookingid } = await bookingApi.create(payload);

    const res = await bookingApi.partialUpdate(bookingid, { totalprice: 220 });

    expect(await bookingApi.expectJson(res, bookingSchema)).toEqual({ ...payload, totalprice: 220 });
  });

  test('A booking cannot be changed or deleted without logging in', async ({ bookingApi }) => {
    const payload = aBooking();
    const { bookingid } = await bookingApi.create(payload);

    const update = await bookingApi.update(bookingid, { ...payload, totalprice: 1 }, { auth: false });
    const remove = await bookingApi.remove(bookingid, { auth: false });

    expect(update.status(), 'update without token').toBe(403);
    expect(remove.status(), 'delete without token').toBe(403);
    const after = await bookingApi.getById(bookingid);
    expect(await bookingApi.expectJson(after, bookingSchema)).toEqual(payload);
  });

  test(
    'A wrong password is rejected with 401 Unauthorized and no login token',
    {
      annotation: {
        type: 'known defect',
        description: 'FINDINGS.md Defect 5: the API answers 200 OK to a wrong password. Remove test.fail() once fixed.',
      },
    },
    async ({ bookingApi }) => {
      const res = await bookingApi.login('admin', 'not-the-password');

      // Security gate: a token for wrong credentials fails the run, always.
      expect(tokenSchema.safeParse(await res.json()).success, 'no token is issued').toBe(false);

      // Known defect: marked as expected to fail. The day the API is fixed this
      // test turns red ("expected to fail, but passed"), so the marker can't be forgotten.
      test.fail(true, 'Defect 5: a wrong password returns 200 instead of 401');
      expect(res.status(), 'status for wrong credentials').toBe(401);
    },
  );

  test('A deleted booking can no longer be found', async ({ bookingApi }) => {
    const { bookingid } = await bookingApi.create(aBooking());

    const remove = await bookingApi.remove(bookingid);
    expect(remove.ok(), `delete returned ${remove.status()}`).toBe(true);

    const after = await bookingApi.getById(bookingid);
    expect(after.status()).toBe(404);
  });
});
