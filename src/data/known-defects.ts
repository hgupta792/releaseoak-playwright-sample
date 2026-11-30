import type { DemoUser } from './users';

/**
 * Known-defect register: which journey is expected to fail for which account,
 * and why (IDs match FINDINGS.md).
 *
 * The fixture marks these tests "expected to fail", so the findings run is GREEN
 * while the app behaves exactly as documented. It turns RED when something
 * changes: a new defect appears, or a listed one is fixed (then remove its entry).
 */
export const knownDefects: Partial<Record<DemoUser, Record<string, string>>> = {
  problem_user: {
    U3: 'F2: "Add to cart" does nothing for the Bolt T-Shirt',
    U4: 'F3: checkout form puts the last name in the first-name field',
    U5: 'F3: checkout form puts the last name in the first-name field',
  },
  error_user: {
    U3: 'F2: "Add to cart" does nothing for the Bolt T-Shirt',
  },
  visual_user: {
    U3: 'F1: listed price differs from the price charged',
    U5: 'F1: listed price differs from the price charged',
  },
  performance_glitch_user: {
    U1: 'F4: login takes over 5 s (budget 3 s)',
  },
};

/** "U3 a customer buys…" -> "U3" */
export const scenarioId = (title: string): string => title.split(' ')[0] ?? '';
