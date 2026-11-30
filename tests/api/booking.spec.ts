import { expect, test, type APIRequestContext } from '@playwright/test';

/**
 * Restful Booker is a public practice API for testers.
 * admin / password123 are the demo credentials published in its own documentation.
 * Each test creates its own booking, so tests never depend on shared data.
 */
const ADMIN = {
  username: process.env.BOOKER_USER ?? 'admin',
  password: process.env.BOOKER_PASSWORD ?? 'password123',
};

const newBooking = () => ({
  firstname: 'Asha',
  lastname: `Verma-${Date.now()}`,
  totalprice: 180,
  depositpaid: true,
  bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
  additionalneeds: 'Breakfast',
});

async function token(request: APIRequestContext) {
  const res = await request.post('/auth', { data: ADMIN });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.token, 'auth should return a token').toBeTruthy();
  return body.token as string;
}

async function create(request: APIRequestContext) {
  const payload = newBooking();
  const res = await request.post('/booking', {
    data: payload,
    headers: { Accept: 'application/json' },
  });
  expect(res.status()).toBe(200);
  const body = await res.json();
  return { id: body.bookingid as number, payload, body };
}

test.describe('Booking API', () => {
  test('health check responds', async ({ request }) => {
    const res = await request.get('/ping');
    expect(res.status()).toBe(201);
  });

  test('a created booking can be read back unchanged', async ({ request }) => {
    const { id, payload } = await create(request);
    const res = await request.get(`/booking/${id}`, { headers: { Accept: 'application/json' } });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(payload);
  });

  test('an update with a valid token changes the booking', async ({ request }) => {
    const { id, payload } = await create(request);
    const updated = { ...payload, totalprice: 220, additionalneeds: 'Late checkout' };
    const res = await request.put(`/booking/${id}`, {
      data: updated,
      headers: { Accept: 'application/json', Cookie: `token=${await token(request)}` },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(updated);
  });

  test('an update without a token is refused', async ({ request }) => {
    const { id, payload } = await create(request);
    const res = await request.put(`/booking/${id}`, {
      data: { ...payload, totalprice: 1 },
      headers: { Accept: 'application/json' },
    });
    expect(res.status()).toBe(403);
  });

  test('a deleted booking is gone', async ({ request }) => {
    const { id } = await create(request);
    const del = await request.delete(`/booking/${id}`, {
      headers: { Cookie: `token=${await token(request)}` },
    });
    expect(del.ok(), `delete returned ${del.status()}`).toBeTruthy();
    const after = await request.get(`/booking/${id}`);
    expect(after.status()).toBe(404);
  });
});
