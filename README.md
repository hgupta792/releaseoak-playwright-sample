# ReleaseOak sample engagement: release checks for a web shop and its API

[![Playwright checks](https://github.com/hgupta792/releaseoak-playwright-sample/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/hgupta792/releaseoak-playwright-sample/actions/workflows/playwright.yml)

Regressions reach production when nothing checks the critical customer journeys before a release. This repository is what a client receives at the end of a ReleaseOak *Regression automation* engagement. It uses two public practice apps, because client work is confidential.

- **[Regression report](https://hgupta792.github.io/releaseoak-playwright-sample/regression/)**: the 10 scenarios, all passing.
- **[Findings report](https://hgupta792.github.io/releaseoak-playwright-sample/findings/)**: the defects, each with a screenshot, video and trace.
- **[FINDINGS.md](FINDINGS.md)**: what is broken, how serious it is, and what to fix first.
- **[HANDOVER.md](HANDOVER.md)**: how the client team runs and extends the suite.

## The 10 scenarios

| ID | Scenario | Type |
|---|---|---|
| U1 | A customer logs in and sees the product list within 3 seconds | positive |
| U2 | Login is refused for a locked-out account and for a wrong password | negative |
| U3 | A customer buys two items and pays item total plus tax | positive |
| U4 | Checkout is blocked when the postal code is missing | negative |
| U5 | The price charged is the price shown on the product list | positive |
| A1 | A created booking reads back unchanged, in the agreed response format | positive |
| A2 | A partial update with a valid token changes only that field | positive |
| A3 | Update and delete without a token are refused | negative |
| A4 | Wrong credentials get 401 and no token (fails today: defect F5) | negative |
| A5 | A deleted booking can no longer be found | positive |

U1–U5 run in a real browser on [Sauce Demo](https://www.saucedemo.com). A1–A5 call the [Restful Booker](https://restful-booker.herokuapp.com) API directly, with no browser.

## Two runs

| Run | What it does | Result |
|---|---|---|
| **Regression** `npm test` | The 10 scenarios as a normal customer. Runs on every pull request; a failure blocks the merge. | All pass |
| **Findings** `npm run test:findings` | U1, U3, U4 and U5 again, as 4 demo accounts that are faulty on purpose. | 7 failures = 4 defects ([FINDINGS.md](FINDINGS.md)) |

## How it is built

```
src/
  config/settings.ts   all settings in one place, checked at start-up
  pages/               one class per screen: Login, Inventory, Cart, Checkout
  utils/               small helpers (reading prices)
  api/                 ApiClient (get/post/put/patch/delete for any API),
                       BookingApi (booking endpoints), expected response format
  data/                test data and demo accounts
  fixtures/            gives each test what it needs and cleans up after it
tests/
  setup/               logs in once per account and saves the session
  ui/                  U1–U5
  api/                 A1–A5
```

- Tests describe behaviour only. Locators, URLs and auth live in `src/`, so a UI change means editing one file.
- No fixed sleeps: tests wait for the page to be ready.
- Every API test creates its own booking and deletes it afterwards, so tests run in any order.
- Lint and type checks run on every pull request.

## What a client receives

1. The suite in their own repository.
2. A CI check on every pull request, plus published reports after each merge.
3. A findings report with severity, evidence and recommendations.
4. A handover document and a handover call.

Engagement scope, timeline and indicative prices: [releaseoak.com/services](https://releaseoak.com/services/).

## Run it yourself

Requires Node.js 20.12 or newer.

```bash
npm ci
npx playwright install chromium
npm test                 # regression: all pass
npm run test:findings    # findings: 7 failures, the defects in FINDINGS.md
npm run report           # open the HTML report
```

Every setting has a default. To test another environment, copy `.env.example` to `.env`, or set the variables in CI secrets: `WEB_URL`, `API_URL`, `WEB_PASSWORD`, `API_USER`, `API_PASSWORD`, `LOGIN_BUDGET_MS`. The defaults are the public demo values printed on the apps' own pages.

## About ReleaseOak

Web and API regression automation for SaaS teams and agencies. [releaseoak.com](https://releaseoak.com) · hello@releaseoak.com
