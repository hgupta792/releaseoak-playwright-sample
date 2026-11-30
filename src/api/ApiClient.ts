import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { z } from 'zod';

export type RequestOptions = {
  data?: unknown;
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
};

/**
 * General HTTP client for any API under test. Knows nothing about a specific
 * API: resource clients (e.g. BookingApi) extend it and add their endpoints.
 * Paths are relative to the project's baseURL (API_URL in settings).
 */
export class ApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  async get(path: string, options: RequestOptions = {}): Promise<APIResponse> {
    return await this.request.get(path, options);
  }

  async post(path: string, options: RequestOptions = {}): Promise<APIResponse> {
    return await this.request.post(path, options);
  }

  async put(path: string, options: RequestOptions = {}): Promise<APIResponse> {
    return await this.request.put(path, options);
  }

  async patch(path: string, options: RequestOptions = {}): Promise<APIResponse> {
    return await this.request.patch(path, options);
  }

  async delete(path: string, options: RequestOptions = {}): Promise<APIResponse> {
    return await this.request.delete(path, options);
  }

  /** Checks the status code, then checks the JSON body against the expected format and returns it typed. */
  async expectJson<T extends z.ZodType>(res: APIResponse, schema: T, status = 200): Promise<z.output<T>> {
    expect(res.status(), `${res.url()} status`).toBe(status);
    return schema.parse(await res.json());
  }
}
