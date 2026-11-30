# Automated release checks for an online shop and its booking service

[![Playwright checks](https://github.com/hgupta792/releaseoak-playwright-sample/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/hgupta792/releaseoak-playwright-sample/actions/workflows/playwright.yml)

This is a sample project by [ReleaseOak](https://releaseoak.com). It shows what a company receives when we set up automated testing for them. Client work is confidential, so we used two free practice websites that are built for testers:

- **[Sauce Demo](https://www.saucedemo.com)**: an online shop (log in, add items to a cart, check out).
- **[Restful Booker](https://restful-booker.herokuapp.com)**: a hotel booking service that other software talks to through an API.

## Watch the 90-second walkthrough

A short tour of what ReleaseOak sets up: the website checks in a real browser, the booking-system checks, a real pricing bug being caught, the checks running on GitHub, and what a client receives.

**Video**: https://github.com/user-attachments/assets/09f00232-08df-4d68-a8c0-9347fd0b71fe

## In one minute

- **What we built:** 11 automatic checks of the things that would hurt most if they broke, such as logging in, paying the right amount and keeping bookings safe. They run on every proposed change, and the change can't go live if a check fails.
- **What we found:** 5 defects. The most serious: the shop shows one price and charges another.
- **See the results** (no installation needed):
  - [Critical checks report](https://hgupta792.github.io/releaseoak-playwright-sample/regression/): the 11 checks, all passing (plus one login step that runs first).
  - [Faulty users report](https://hgupta792.github.io/releaseoak-playwright-sample/findings/): each defect, with a screenshot and a video of it happening.
  - [FINDINGS.md](FINDINGS.md): the defects explained in plain language, and what to fix first.
  - [HANDOVER.md](HANDOVER.md): how a client's team runs and extends the checks after we leave.

## The 11 checks

**On the website**, using a real browser, the way a customer would:

| Check | Why it matters |
|---|---|
| A customer can log in and sees the products within the time limit (3 seconds) | Customers who can't get in, or wait too long, leave |
| Login is refused for a locked-out account, with a clear message | Blocked accounts must stay blocked |
| Login is refused for a wrong password, with a clear message | Only the right person gets in |
| A customer buys two items and pays the item total plus tax | The main way the shop makes money |
| Checkout stops when the postal code is missing | Orders without an address can't be delivered |
| The customer is charged the price shown on the product list | Charging a different price loses trust and can be illegal |

**On the booking service**, talking to it directly with no browser:

| Check | Why it matters |
|---|---|
| A new booking can be read back unchanged, in the agreed format | Bookings are stored correctly, and other apps can read them |
| A logged-in user can change the price of a booking | Staff can correct a booking |
| A booking cannot be changed or deleted without logging in | Strangers can't touch customers' bookings |
| A wrong password is rejected with "401 Unauthorized" and no login token | **Currently fails: Defect 5** in FINDINGS.md |
| A deleted booking can no longer be found | Deleting really deletes |

## How to run the tests

First-time setup (needs Node.js 20.12 or newer):

```bash
npm ci
npx playwright install chromium
```

Then there are two commands:

| Command | What it runs | When to run it |
|---|---|---|
| `npm run test:critical` | The 11 checks above, as a normal customer. All should pass. | Before every release, and on every proposed change (CI runs it automatically). |
| `npm run test:faulty-users` | 4 of the website checks again, logged in as each of Sauce Demo's 4 login names that are broken on purpose. 7 runs fail, and those failures are the defects in [FINDINGS.md](FINDINGS.md). | When you want to see the defects for yourself (CI runs it after every merge). |

To see the results, run `npm run report`: it opens the report of the last run in your browser.

The latest online reports: [critical checks](https://hgupta792.github.io/releaseoak-playwright-sample/regression/) · [faulty users](https://hgupta792.github.io/releaseoak-playwright-sample/findings/)

## What a client receives

1. These checks, set up in the client's own code repository.
2. An automatic check on every proposed change, and the reports published as web pages.
3. A defect report like [FINDINGS.md](FINDINGS.md): what is broken, how serious it is, and what to fix first.
4. A handover document like [HANDOVER.md](HANDOVER.md), and a handover call.

Scope, timeline and prices: [releaseoak.com/services](https://releaseoak.com/services/).

---

## For developers

**Tools:** Playwright 1.65 with TypeScript, Chromium, GitHub Actions.

```
src/
  config/settings.ts   all settings in one place, checked when a run starts
  pages/               one class per shop screen: Login, Inventory, Cart, Checkout
  api/                 ApiClient (get/post/put/patch/delete for any API),
                       BookingApi (the booking endpoints), expected response format
  data/                test data and the demo login names
  fixtures/            gives each test what it needs and cleans up after it
  utils/               small helpers (reading prices)
tests/
  setup/               logs in once per login name and saves the session
  ui/                  the 6 website checks
  api/                 the 5 booking-service checks
```

- Tests only describe behaviour. Screen locators, web addresses and logins live in `src/`, so when a screen changes, one file changes.
- There are no fixed waits: tests continue as soon as the page is ready.
- Every booking test creates its own booking and deletes it afterwards, so tests can run in any order.
- Lint and type checks run with the tests on every change.

- `npm run check` runs the type check and lint, the same as CI. Website checks tagged `@per-user` are the ones repeated for each faulty login name.

Every setting has a default. To test another environment, copy `.env.example` to `.env`, or set these as CI secrets: `WEB_URL`, `API_URL`, `WEB_PASSWORD`, `API_USER`, `API_PASSWORD`, `LOGIN_BUDGET_MS`. The defaults are the public demo values printed on the practice sites.

## About ReleaseOak

We set up and maintain automated testing for software companies and agencies.

Built by **Himanshu Gupta**, founder of ReleaseOak · [LinkedIn](https://www.linkedin.com/in/himanshu-gupta-36bb3b398) · [releaseoak.com](https://releaseoak.com) · hello@releaseoak.com
