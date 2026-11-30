import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { settings } from '../config/settings';
import {
  createdBookingSchema,
  tokenSchema,
  type BookingPayload,
  type CreatedBooking,
} from './booking.schema';

type AuthMode = { auth?: boolean };

/**
 * Client for the Booking API: the API equivalent of a page object.
 * Tests describe intent ("create a booking", "delete without a token");
 * URLs, headers and the auth cookie live here, in one place.
 *
 * Methods that a test may want to assert negatively return the raw response.
 * `create` is a setup step, so it asserts success itself and returns typed data.
 */
export class BookingApi {
  private cachedToken?: string;
  private readonly created = new Set<number>();

  constructor(private readonly request: APIRequestContext) {}

  /** Raw login call, for tests about authentication itself. */
  login(username: string, password: string): Promise<APIResponse> {
    return this.request.post('/auth', { data: { username, password } });
  }

  /** A valid admin token, fetched once per test and reused. */
  async token(): Promise<string> {
    if (!this.cachedToken) {
      const res = await this.login(settings.API_USER, settings.API_PASSWORD);
      expect(res.status(), 'admin login should succeed').toBe(200);
      this.cachedToken = tokenSchema.parse(await res.json()).token;
    }
    return this.cachedToken;
  }

  async create(payload: BookingPayload): Promise<CreatedBooking> {
    const res = await this.request.post('/booking', { data: payload });
    expect(res.status(), 'create booking').toBe(200);
    const created = createdBookingSchema.parse(await res.json());
    this.created.add(created.bookingid);
    return created;
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  async patch(id: number, changes: Partial<BookingPayload>, { auth = true }: AuthMode = {}) {
    return this.request.patch(`/booking/${id}`, { data: changes, headers: await this.authHeader(auth) });
  }

  async update(id: number, payload: BookingPayload, { auth = true }: AuthMode = {}) {
    return this.request.put(`/booking/${id}`, { data: payload, headers: await this.authHeader(auth) });
  }

  async delete(id: number, { auth = true }: AuthMode = {}) {
    const res = await this.request.delete(`/booking/${id}`, { headers: await this.authHeader(auth) });
    if (res.ok()) this.created.delete(id);
    return res;
  }

  /** Called by the fixture after every test: removes anything the test created. */
  async cleanUp(): Promise<void> {
    for (const id of [...this.created]) {
      await this.delete(id);
    }
  }

  private async authHeader(auth: boolean): Promise<Record<string, string>> {
    return auth ? { Cookie: `token=${await this.token()}` } : {};
  }
}
