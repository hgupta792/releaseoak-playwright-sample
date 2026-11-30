# Handover: automated checks for the Sauce Demo shop and booking service

*This is the document a client's team receives when a ReleaseOak project ends. Here it is written for the sample project.*

**Handed over:** 30 November 2026 · **Owner from now on:** your QA lead or a developer you name · **Support after handover:** as agreed in the proposal.

## 1. What you now have

- **11 automatic checks**: 6 on the website and 5 on the booking service. They cover logging in, paying the right amount, required checkout fields and keeping bookings safe. The list is in the [README](README.md).
- **An automatic gate.** Every proposed change (pull request) runs the checks, and a change can't be merged while one fails.
- **Published reports.** After every merge, the latest results go online: the [critical checks report](https://hgupta792.github.io/releaseoak-playwright-sample/regression/) and the [faulty users report](https://hgupta792.github.io/releaseoak-playwright-sample/findings/).
- **A defect report**, [FINDINGS.md](FINDINGS.md), with 5 defects and what to fix first.

## 2. How to run the tests

| I want to… | Do this |
|---|---|
| Run the 11 critical checks (before a release; CI runs them on every change) | `npm run test:critical` |
| Run the website checks for each faulty login name, to see the defects | `npm run test:faulty-users` |
| Run the checks against our staging site | set `WEB_URL` and `API_URL` (see `.env.example`), then `npm run test:critical` |
| See why a check failed | `npm run report`, click the failed check, look at the screenshot or video |
| Check the code is tidy, as the gate does | `npm run check` |

## 3. When a check fails, ask 3 questions

1. **Does it fail again if I run it again?** If not, the check is unreliable. Open the recording ("trace") in the report, see where it went wrong, and fix the wait in the page class. Don't add fixed pauses; the code checker blocks them.
2. **Can a person make the same thing happen by hand?** If yes, it's a **product defect**. Report it, and attach the screenshot and video from the report.
3. **If not:** did the screen or the service change on purpose? Then the **check needs updating**, in the page class or the expected response format. If nothing changed, it's an **environment problem** (test data, network or servers).

## 4. Adding a new check

1. Write down what could go wrong in plain words, for example: "customers can't use a discount code".
2. For a new screen, add a page class in `src/pages/`. For a new API, add a class in `src/api/` that extends `ApiClient`, with one method per endpoint (copy `BookingApi`). Register it in `src/fixtures/index.ts`.
3. Write the check in `tests/ui/` or `tests/api/`. Give it a plain-sentence name, because that name appears in the reports.
4. If it is a website check that should also run for every login name, tag it `@per-user`.
5. Run `npm run check && npm run test:critical`, then open a pull request. The gate must be green.

## 5. When a defect is fixed

- **Defect 5 (booking service):** its check is marked as a known failure with `test.fail()` in `tests/api/booking.spec.ts`. Once the service is fixed, the check reports "expected to fail, but passed". Delete that line.
- **Defects 1–4 (shop):** the matching runs in `npm run test:faulty-users` start passing. Once a login name passes all its runs, it can join the critical checks.

## 6. Passwords and access

- No real passwords are stored in this code. Give them to the checks as environment variables on your computer, or as GitHub Actions secrets in the pipeline.
- The checks only need a test account and a test environment, never real customer data.
- Ownership of the code is set out in the project contract.

## 7. Suggested next steps

1. Fix Defect 1 before the next release.
2. Add Firefox and Safari (WebKit) checks if your customers use them. This roughly doubles the run time.
