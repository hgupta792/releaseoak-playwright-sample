import { z } from 'zod';

/**
 * All suite settings in one place.
 * Sources, highest priority first: environment variables (CI secrets), a local
 * `.env` file (never committed), then the defaults below. Values are validated
 * at start-up, so a bad URL stops the run with one clear message.
 */
try {
  process.loadEnvFile();
} catch {
  // No .env file: environment variables and defaults apply.
}

const schema = z.object({
  WEB_URL: z.url().default('https://www.saucedemo.com'),
  API_URL: z.url().default('https://restful-booker.herokuapp.com'),
  // Public demo credentials, printed on the demo apps' own pages and docs.
  WEB_PASSWORD: z.string().min(1).default('secret_sauce'),
  API_USER: z.string().min(1).default('admin'),
  API_PASSWORD: z.string().min(1).default('password123'),
  /** Login must show the product list within this many milliseconds. */
  LOGIN_BUDGET_MS: z.coerce.number().int().positive().default(3_000),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(`Invalid test configuration:\n${z.prettifyError(parsed.error)}`);
}

export const settings = parsed.data;
