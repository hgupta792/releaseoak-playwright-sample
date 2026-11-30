/**
 * Sauce Demo (Swag Labs) is a public practice shop run by Sauce Labs.
 * These usernames and the shared password are printed on its own login page,
 * so they are public demo values, not secrets. Override with env vars if needed.
 */
export const DEMO_PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

export const users = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
} as const;

export type DemoUser = (typeof users)[keyof typeof users];

export const shopper = {
  firstName: 'Asha',
  lastName: 'Verma',
  postalCode: '302001',
};
