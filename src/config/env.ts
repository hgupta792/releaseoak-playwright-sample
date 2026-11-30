import { z } from 'zod';

/**
 * Single source of truth for settings.
 * Every value has a safe default so `npm test` works with no setup; override per
 * environment with real environment variables, a local `.env` file, or CI secrets.
 * Invalid values fail fast at start-up instead of as confusing test failures later.
 */
try {
  process.loadEnvFile(); // reads ./.env if present (Node 20.12+); never committed
} catch {
  // no .env file: defaults and real environment variables apply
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

export const env = parsed.data;
