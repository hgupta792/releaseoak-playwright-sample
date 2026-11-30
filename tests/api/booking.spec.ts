import { bookingSchema, tokenSchema } from '../../src/api/booking.schema';
import { aBooking } from '../../src/data/builders';
import { expect, test } from '../../src/fixtures';

/**
 * Risk: bookings are lost, changed by the wrong person, or returned in a shape
 * the front end can't read. Every test creates its own booking and the
 * `bookingApi` fixture deletes it afterwards, so tests run in any order, in parallel.
 */
test.describe('Booking API', () => {
  test('A1 a created booking reads back unchanged and matches the contract', { tag: '@smoke' }, async ({ bookingApi }) => {
    const payload = aBooking();
    const { bookingid } = await bookingApi.create(payload);

    const res = await bookingApi.get(bookingid);

    expect(res.status()).toBe(200);
    expect(bookingSchema.parse(await res.json())).toEqual(payload);
  });

  test('A2 a partial update with a valid token changes only that field', async ({ bookingApi }) => {
    const payload = aBooking();
    const { bookingid } = await bookingApi.create(payload);

    const res = await bookingApi.patch(bookingid, { totalprice: 220 });

    expect(res.status()).toBe(200);
    expect(bookingSchema.parse(await res.json())).toEqual({ ...payload, totalprice: 220 });
  });

  test('A3 update and delete without a token are refused and change nothing', async ({ bookingApi }) => {
    const payload = aBooking();
    const { bookingid } = await bookingApi.create(payload);

    const update = await bookingApi.update(bookingid, { ...payload, totalprice: 1 }, { auth: false });
    const remove = await bookingApi.delete(bookingid, { auth: false });

    expect(update.status(), 'update without token').toBe(403);
    expect(remove.status(), 'delete without token').toBe(403);
    const after = await bookingApi.get(bookingid);
    expect(bookingSchema.parse(await after.json())).toEqual(payload);
  });

  test(
    'A4 wrong credentials get 401 Unauthorized and no token',
    {
      annotation: {
        type: 'known defect',
        description: 'FINDINGS.md F5: the API answers 200 OK to wrong credentials. Remove test.fail() once fixed.',
      },
    },
    async ({ bookingApi }) => {
      const res = await bookingApi.login('admin', 'not-the-password');

      // Security gate: a token for wrong credentials fails the run, always.
      expect(tokenSchema.safeParse(await res.json()).success, 'no token is issued').toBe(false);

      // Known defect: marked as expected to fail. The day the API is fixed this
      // test turns red ("expected to fail, but passed"), so the marker can't be forgotten.
      test.fail(true, 'F5: wrong credentials return 200 instead of 401');
      expect(res.status(), 'status for wrong credentials').toBe(401);
    },
  );

  test('A5 a deleted booking can no longer be found', async ({ bookingApi }) => {
    const { bookingid } = await bookingApi.create(aBooking());

    const remove = await bookingApi.delete(bookingid);
    expect(remove.ok(), `delete returned ${remove.status()}`).toBe(true);

    const after = await bookingApi.get(bookingid);
    expect(after.status()).toBe(404);
  });
});
