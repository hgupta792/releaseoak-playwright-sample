# Handover: Sauce Demo regression suite

*This is the document a client team receives at the end of an engagement, written here for the sample project.*

**Handed over:** 30 November 2026 · **Suite owner after handover:** your QA lead or a nominated developer · **Support after handover:** as agreed in the proposal.

## 1. What you now have

- 10 regression scenarios (5 web, 5 API) guarding login, purchase, price consistency, validation, and the booking API's contract, auth and data lifecycle.
- A GitHub Actions pipeline that **blocks merges** when a scenario fails, and publishes the HTML reports after each merge to main.
- A findings run that replays the customer journeys as other account types, a known-defect register (`src/data/known-defects.ts`) and [FINDINGS.md](FINDINGS.md) with 5 classified defects. The findings run is green while those defects behave as documented, and turns red when something changes.

## 2. Day-to-day use

| I want to… | Do this |
|---|---|
| Run the suite before a release | `npm test` |
| Run only the quickest checks | `npm run test:smoke` |
| Check against staging | set `WEB_URL` / `API_URL` (see `.env.example`), then `npm test` |
| See why something failed | `npm run report`: open the test, then the screenshot or trace |
| Check code quality | `npm run check` (type check + lint, the same as CI) |

## 3. When a test fails: triage in 3 questions

1. **Does it fail again on a re-run?** If not, treat it as a flaky test. Open the trace, find the race, and fix the wait in the page object. Never add a fixed sleep: lint blocks `waitForTimeout`.
2. **Can a person reproduce it by hand?** If yes, it's an **app defect**: log it with the report's screenshot and trace attached.
3. **If not:** did the page or API change on purpose? Then it's a **test issue**: update the locator in the page object or the contract in `src/api/booking.schema.ts`. If neither changed, check the data and services: it's an **environment** problem.

## 4. Adding a scenario

1. Name the risk first: *"customers can't apply a discount code"*.
2. If the screen is new, add a page object in `src/pages/` and register it in `src/fixtures/index.ts`.
3. Write the test in `tests/ui/` or `tests/api/`. Import `test` and `expect` from `src/fixtures`, never from `@playwright/test`.
4. Use `getByTestId` / `getByRole` locators, web-first assertions (`await expect(locator)…`) and data builders from `src/data/builders.ts`.
5. Tag it: `@smoke` if it must run on every commit, `@critical` if it protects money or access, `@journey` if the findings run should replay it per account.
6. Run `npm run check && npm test`, then open a pull request. CI must be green.

## 5. Known defects and their markers

| Finding | Where it's marked | What to do when it's fixed |
|---|---|---|
| F5 (API returns 200 for wrong credentials) | `test.fail()` in A4, `tests/api/booking.spec.ts` | A4 turns red with "expected to fail, but passed". Delete the `test.fail()` line. |
| F1–F4 (faulty accounts) | `src/data/known-defects.ts` (findings run) | The findings run turns red ("expected to fail, but passed"). Remove the entry; once an account has none left, add it to the regression projects. |

## 6. Secrets and access

- No real credentials are stored in this repository. Supply them as environment variables locally and as **GitHub Actions secrets** in CI.
- The suite only needs a test account and a test environment, never production data.
- Ownership of the code is set out in the engagement contract.

## 7. Recommended next steps

1. Fix F1 before the next release (pricing).
2. Add Firefox and WebKit projects if your traffic justifies it (roughly doubles run time).
3. Add an accessibility smoke check (`@axe-core/playwright`) to the login and checkout pages.
4. Review flaky-test history monthly; any test that needed a retry gets fixed within the sprint.
