# ReleaseOak sample engagement: release checks for a web shop and its API

[![Playwright checks](https://github.com/hgupta792/releaseoak-playwright-sample/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/hgupta792/releaseoak-playwright-sample/actions/workflows/playwright.yml)

**The problem we solve:** regressions reach production because nothing checks the critical customer journeys before a release.
This repository is what a client receives at the end of a ReleaseOak *Regression automation* engagement. It's built on two public practice apps because client work is confidential.

**See it without installing anything:**
- 📊 **[Latest test report](https://hgupta792.github.io/releaseoak-playwright-sample/)**: regression and findings, with screenshots, traces and video of every failure. Rebuilt on every push and every night.
- 🐞 **[Findings report](FINDINGS.md)**: 5 defects, each caught by an automated test, each with evidence.
- 🤝 **[Handover document](HANDOVER.md)**: exactly what a client team gets to own and run the suite.

## What this shows

1. **Tests that protect money and access, not just pages.** 10 scenarios, each tied to a business risk: login, purchase totals, price consistency, input validation, and the API contract, authorisation and data lifecycle.
2. **A framework your developers will accept.** Page objects, a typed API client, fixtures, test-data builders, validated configuration. No copied setup code, no fixed sleeps, no hard-coded URLs or secrets.
3. **A CI gate that blocks bad merges.** Type check, lint and the regression suite on every pull request (about 16 s of tests), plus a nightly run.
4. **Defects reported so they get fixed.** Each failure is classified as *app defect*, *test issue* or *environment*, so it reaches the right person.
5. **A clean handover.** The docs explain how to run it, how to add a test and what to do when something fails.

## Results at a glance

| Run | What it does | Result | Gates merges? |
|---|---|---|---|
| **Regression** (`npm test`) | 5 web + 5 API scenarios as a normal customer | 12 / 12 passed (incl. 1 set-up step) | **Yes** |
| **Findings** (`npm run test:findings`) | The 4 web customer journeys replayed as 4 deliberately faulty accounts | 7 failures, 5 defects (see [FINDINGS.md](FINDINGS.md)) | No |

| # | Severity | Finding |
|---|---|---|
| F1 | High | The price shown on the product list is not the price charged |
| F2 | High | "Add to cart" silently fails for some products |
| F3 | High | The checkout form scrambles input, so no order can be placed |
| F4 | Medium | Login takes over 5 s for one account type (budget: 3 s) |
| F5 | Medium | The API answers "200 OK" to wrong credentials instead of "401" |

## What a client receives

| Deliverable | In this repo |
|---|---|
| Regression suite for the release-critical journeys, in **your** repository | `src/`, `tests/` |
| CI pipeline: pull-request gate, nightly run, published HTML report | `.github/workflows/playwright.yml` |
| Findings report with severity, evidence and recommendations | [FINDINGS.md](FINDINGS.md) |
| Handover: how to run, extend and triage | [HANDOVER.md](HANDOVER.md), [docs/architecture.md](docs/architecture.md) |
| Handover call (recorded) | arranged with your team |

## How an engagement runs

1. **Days 1–2, risk review:** we agree which journeys would hurt most if they broke, and you give us access to a test environment.
2. **Days 3–8, build:** the suite grows in a pull request in your repository, which you can review at any time.
3. **Days 9–10, CI, findings and handover:** the gate goes live, the findings report is delivered, and the handover call takes place.

Scope, timeline and indicative prices: [releaseoak.com/services](https://releaseoak.com/services/).

## The 10 scenarios

| ID | Scenario | Type | Tags |
|---|---|---|---|
| U1 | A valid customer reaches the product list within the time budget | positive | @smoke @journey |
| U2 | Login is refused for a locked-out account and for a wrong password, with a clear message | negative, data-driven | |
| U3 | A customer buys two items and pays item total plus tax | positive | @critical @journey |
| U4 | Checkout is blocked when the postal code is missing | negative | @journey |
| U5 | The price charged is the price shown on the product list and in the cart | positive | @critical @journey |
| A1 | A created booking reads back unchanged and matches the response contract | positive | @smoke |
| A2 | A partial update with a valid token changes only that field | positive | |
| A3 | Update and delete without a token are refused and change nothing | negative | |
| A4 | Wrong credentials get 401 and no token (known defect F5, marked *expected to fail*) | negative | |
| A5 | A deleted booking can no longer be found | positive | |

## Architecture

```
src/
  config/env.ts        typed, validated settings (one place, safe defaults)
  pages/               page objects: Login, Inventory, Cart, Checkout
  api/                 BookingApi client + response contracts (zod schemas)
  data/                test-data builders and demo accounts
  fixtures/            test.extend: ready page objects, API client with auto clean-up
tests/
  setup/               logs in once per account, saves the session
  ui/                  web scenarios U1–U5
  api/                 API scenarios A1–A5
```

Design decisions and the reasons for them: [docs/architecture.md](docs/architecture.md).

## Run it yourself

Requires Node.js 20.12 or newer.

```bash
npm ci
npx playwright install chromium
npm test                 # regression: must be green
npm run test:findings    # findings: 7 failures by design
npm run check            # type check + lint
npm run report           # open the HTML report
```

Configuration: every setting has a working default. To point the suite at another environment, copy `.env.example` to `.env` or set environment variables (CI secrets in a pipeline).

| Variable | Default | Used for |
|---|---|---|
| `WEB_URL` | `https://www.saucedemo.com` | Web app under test |
| `API_URL` | `https://restful-booker.herokuapp.com` | API under test |
| `WEB_PASSWORD` | public demo password | Web login |
| `API_USER` / `API_PASSWORD` | public demo admin | API token |
| `LOGIN_BUDGET_MS` | `3000` | Maximum acceptable login time |

The defaults are public demo values, printed on the apps' own pages and docs. Real credentials never go in the repository.

## About ReleaseOak

ReleaseOak builds and maintains web and API regression automation for SaaS teams and agencies: scoped work, running in your CI, with a documented handover.
[releaseoak.com](https://releaseoak.com) · hello@releaseoak.com
