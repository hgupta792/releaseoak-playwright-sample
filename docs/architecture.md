# Architecture and design decisions

## Layers

```
tests/ (what we check)  ──uses──▶  src/fixtures (ready-made test objects)
                                        │
                     ┌──────────────────┼──────────────────┐
                     ▼                  ▼                  ▼
               src/pages          src/api             src/data
            (page objects)   (API client + contracts)  (builders, accounts)
                     └──────────────────┬──────────────────┘
                                        ▼
                                  src/config/settings.ts
                            (validated settings, defaults)
```

Tests only describe behaviour. Locators, URLs, headers, auth and data shapes live in `src/`, so a UI or API change means editing one file, not every test.

## Decisions

| Decision | Why |
|---|---|
| **Fixtures (`test.extend`) instead of `beforeEach` blocks** | Tests ask for what they need (`shop`, `checkout`, `bookingApi`) and get it ready to use. Set-up and clean-up live in one place, and nothing is set up that a test doesn't use. |
| **Log in once per account (`tests/setup`), reuse the session** | UI tests start on the product list, which is faster and has fewer moving parts. Only the login tests use the login form. |
| **Typed API client (`BookingApi`)** | The API equivalent of a page object: tests say "delete without a token", and the client knows the URL and the cookie format. |
| **Response contracts with zod** | A renamed or wrongly typed field fails with a clear message, even when the status is still 200. That catches breaking API changes before the front end does. |
| **Every API test creates its own data; the fixture deletes it** | Tests are independent, safe in parallel and leave no rubbish in shared environments. |
| **Configuration validated at start-up** | A wrong URL or missing secret fails immediately with a readable message, not as 10 confusing test failures. |
| **`data-test` attributes and roles for locators** | They survive redesigns. CSS paths don't. |
| **Web-first assertions only, no fixed sleeps** | Waits end as soon as the page is ready. Lint rejects `waitForTimeout`. |
| **Known defects marked with `test.fail()` plus an annotation** | The suite stays green and honest. The day the defect is fixed, the test turns red, so the marker gets removed. |
| **Findings run = same tests, different account (`demoUser` option)** | One suite, many user profiles, no duplicated test code. |
| **Known-defect register (`src/data/known-defects.ts`)** | Documented defects are marked expected-to-fail by a fixture, so the findings run is green while nothing changes and red the moment something does (a new defect, or a fix). |
| **Lint with typed rules + `eslint-plugin-playwright`** | Catches the top causes of flaky suites in review: missing `await`, `test.only`, fixed sleeps, conditional logic in tests. |
| **Retries: 1 in CI, 0 locally and in the findings run** | A retry in CI keeps a trace of what went wrong, so flakiness is visible rather than hidden. |

## CI pipeline

```
pull request ─▶ Checks: type check + lint + regression tests (must be green to merge)
merge to main ─▶ Checks ─▶ Publish: findings run + both HTML reports to GitHub Pages
```
