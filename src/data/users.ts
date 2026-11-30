/**
 * Sauce Demo accounts. The usernames are printed on the app's own login page.
 * `standard_user` behaves correctly; the others are deliberately faulty and are
 * used only by the findings run (see playwright.config.ts).
 */
export const demoUsers = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
} as const;

export type DemoUser = (typeof demoUsers)[keyof typeof demoUsers];

/** Accounts the findings run replays the customer journeys as. */
export const faultyUsers = [
  demoUsers.problem,
  demoUsers.performanceGlitch,
  demoUsers.error,
  demoUsers.visual,
] as const;

export const authFile = (user: DemoUser) => `.auth/${user}.json`;
