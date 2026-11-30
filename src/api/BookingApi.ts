import type { APIResponse } from '@playwright/test';
import { settings } from '../config/settings';
import { ApiClient } from './ApiClient';
import {
  createdBookingSchema,
  tokenSchema,
  type BookingPayload,
  type CreatedBooking,
} from './booking.schema';

type AuthMode = { auth?: boolean };

/**
 * Restful Booker endpoints. Requests go through ApiClient; this class only adds
 * the URLs, the auth cookie and clean-up of bookings a test creates.
 */
export class BookingApi extends ApiClient {
  private cachedToken?: string;
  private readonly created = new Set<number>();

  async login(username: string, password: string): Promise<APIResponse> {
    return await this.post('/auth', { data: { username, password } });
  }

  /** Admin token, fetched once per test and reused. */
  async token(): Promise<string> {
    if (!this.cachedToken) {
      const res = await this.login(settings.API_USER, settings.API_PASSWORD);
      this.cachedToken = (await this.expectJson(res, tokenSchema)).token;
    }
    return this.cachedToken;
  }

  /** Set-up step: creates a booking, checks it worked, and records it for clean-up. */
  async create(payload: BookingPayload): Promise<CreatedBooking> {
    const created = await this.expectJson(await this.post('/booking', { data: payload }), createdBookingSchema);
    this.created.add(created.bookingid);
    return created;
  }

  async getById(id: number): Promise<APIResponse> {
    return await this.get(`/booking/${id}`);
  }

  async update(id: number, payload: BookingPayload, { auth = true }: AuthMode = {}): Promise<APIResponse> {
    return await this.put(`/booking/${id}`, { data: payload, headers: await this.authHeader(auth) });
  }

  async partialUpdate(id: number, changes: Partial<BookingPayload>, { auth = true }: AuthMode = {}): Promise<APIResponse> {
    return await this.patch(`/booking/${id}`, { data: changes, headers: await this.authHeader(auth) });
  }

  async remove(id: number, { auth = true }: AuthMode = {}): Promise<APIResponse> {
    const res = await this.delete(`/booking/${id}`, { headers: await this.authHeader(auth) });
    if (res.ok()) this.created.delete(id);
    return res;
  }

  /** Called by the fixture after each test: deletes anything the test created. */
  async cleanUp(): Promise<void> {
    for (const id of [...this.created]) {
      await this.remove(id);
    }
  }

  private async authHeader(auth: boolean): Promise<Record<string, string>> {
    return auth ? { Cookie: `token=${await this.token()}` } : {};
  }
}
