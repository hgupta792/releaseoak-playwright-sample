# ReleaseOak sample engagement: Playwright regression + diagnosis

A worked example of what a ReleaseOak engagement delivers. It's built on two public practice applications, not a client project:

- **[Sauce Demo](https://www.saucedemo.com):** a practice web shop by Sauce Labs. Some accounts are faulty on purpose.
- **[Restful Booker](https://restful-booker.herokuapp.com):** a practice booking API for testers.

**Read the findings first:** [FINDINGS.md](FINDINGS.md). 14 regression checks pass, and a diagnosis run found 7 application defects and one performance risk. Each failure is classified as an app defect, a test issue or an environment problem.

## What's inside

| Folder | Purpose | Gates CI? |
|---|---|---|
| `tests/ui` | Release-critical web journeys: login, cart, checkout totals, sorting | Yes |
| `tests/api` | Booking API: create, read, update with and without auth, delete | Yes |
| `tests/diagnosis` | The same journeys run as each faulty demo account; failures are findings | No |
| `tests/support` | Page objects and test data (public demo values only) | |
| `.github/workflows/playwright.yml` | CI: regression gates pushes and pull requests; diagnosis runs alongside | |

Design choices you'd get in a client suite:

- **Web-first waits, no fixed sleeps.** Tests wait for the page to be ready, which tolerates the demo's 5-second slow login without padding every test.
- **Independent test data.** Every API test creates its own booking, so tests can run in any order and in parallel.
- **Stable locators.** The tests use the app's `data-test` attributes, not CSS paths that break on a redesign.
- **Evidence on failure.** Each failure keeps a screenshot, and retried tests record a trace, viewable in the HTML report.

## Run it

Requires Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium
npm test                 # regression (14 checks)
npm run test:diagnosis   # diagnosis (20 checks, 8 fail by design: these are the findings)
npm run report           # open the HTML report
```

## Configuration

Everything has a working default, so `npm test` runs with no setup. To point the suite at another environment or other accounts, set environment variables. In CI, use repository secrets.

| Variable | Default | Used for |
|---|---|---|
| `WEB_URL` | `https://www.saucedemo.com` | Web app under test |
| `API_URL` | `https://restful-booker.herokuapp.com` | API under test |
| `SAUCE_PASSWORD` | public demo password | Web login password |
| `BOOKER_USER` / `BOOKER_PASSWORD` | public demo admin | API auth token |

PowerShell example: `$env:WEB_URL="https://staging.example.com"; npm test`

The default credentials are public demo values, printed on the apps' own pages and docs. Never commit real credentials: pass them as environment variables or CI secrets.

## About ReleaseOak

ReleaseOak builds and maintains web and API regression automation for SaaS teams: scoped work, runs in your CI, documented handover. You can [see our services and indicative pricing](https://releaseoak.com/services/), or email hello@releaseoak.com.
