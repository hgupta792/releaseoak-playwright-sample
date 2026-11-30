# Findings report: Sauce Demo shop and Restful Booker API

**Type:** sample ReleaseOak engagement on public practice apps, not a client project.
**Date:** 30 November 2026. **Tooling:** Playwright 1.65 (TypeScript), Chromium, GitHub Actions.

> Sauce Demo has demo accounts that are broken on purpose, so the web defects below are planted. They show how we find, classify and report defects; we don't claim to have discovered them. The API defect (F5) is real behaviour of the public Restful Booker service.

## 1. Summary

- **Regression:** the 10 scenarios pass for a normal customer. A4 is the exception: it is marked as failing until F5 is fixed.
- **Findings:** 4 of the scenarios (U1, U3, U4, U5) were run again as each of 4 faulty demo accounts: 16 runs, 7 failed. All 7 failures are app defects; none came from a broken test. The result was the same in 4 runs in a row.
- **Defects:** 5 in total (3 high, 2 medium). In a real shop, F1–F3 would cost money or orders.

## 2. How we classify a failure

| Cause | Meaning | Who fixes it |
|---|---|---|
| App defect | The product behaves wrongly | Product team |
| Test issue | The check itself is wrong or fragile | ReleaseOak, at our cost |
| Environment | Data, network or setup is at fault | Whoever owns the environment |

## 3. The 7 failures in the findings run

Each test is written to **pass** on a working shop. It fails only because the account it runs as is broken, so the failure is the evidence.

| Account | Test | What happened | Defect |
|---|---|---|---|
| visual_user | [U5 price charged = price shown](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+visual_user+U5) | Listed $10.62, cart $29.99 | F1 |
| visual_user | [U3 buy two items](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+visual_user+U3) | Listed prices add up to $87.00, charged $45.98 | F1 |
| problem_user | [U3 buy two items](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+problem_user+U3) | Clicked "Add to cart" on the T-Shirt; cart still shows 1 | F2 |
| error_user | [U3 buy two items](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+error_user+U3) | Same as above | F2 |
| problem_user | [U4 postal code required](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+problem_user+U4) | Got "Last Name is required" although the last name was typed | F3 |
| problem_user | [U5 price charged = price shown](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+problem_user+U5) | Checkout can't continue past the details form | F3 |
| performance_glitch_user | [U1 login within 3 s](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+performance_glitch_user+U1) | Login took 5.2 s | F4 |

Click a test name to open it in the [findings report](https://hgupta792.github.io/releaseoak-playwright-sample/findings/), then click the red row: it shows the error, a screenshot, a video and a step-by-step trace. In the report, each row shows the test (for example U5) and the account (for example `findings-visual_user`). To reproduce locally, run `npm run test:findings`.

## 4. Defects

| # | Severity | Defect | Evidence |
|---|---|---|---|
| F1 | **High** | **The price shown is not the price charged** (visual_user). The product list shows a different price on every page load; cart and checkout charge the catalogue price. | Backpack listed at $10.62, $10.12 and $9.39 in three runs; charged $29.99 every time. |
| F2 | **High** | **"Add to cart" silently fails** for the Bolt T-Shirt (problem_user, error_user). No error appears and the button doesn't change. | Cart badge shows 1 instead of 2; the screenshot shows the T-Shirt button unchanged. |
| F3 | **High** | **The checkout form scrambles input** (problem_user). The last name lands in the first-name field, so no order can be placed. | Screenshot: first name "Verma", last name empty, error "Last Name is required". |
| F4 | Medium | **Login takes over 5 seconds** (performance_glitch_user), against a 3-second budget. | 5,238, 5,250 and 5,238 ms in three runs. |
| F5 | Medium | **The API answers "200 OK" to wrong credentials** instead of "401 Unauthorized". No token is issued, but any client or monitor that reads the status code sees a success. | `POST /auth` with a wrong password: status 200, body `{"reason":"Bad credentials"}`. Test A4. |

## 5. Recommendations, in order

1. **F1:** block the release. U5 will confirm the fix.
2. **F2, F3:** fix the mis-wired button and form fields. U3 and U4 will stop them coming back.
3. **F5:** return 401 for wrong credentials, then remove the `test.fail()` line in A4.
4. **F4:** find the 5-second delay in the login path. The 3-second budget in U1 stays.

## 6. Scope and limits

- **Tested:** login, cart, two-item checkout totals, postal-code validation and price consistency. On the API: response format, create, read, partial update, refusal without a token, wrong credentials and delete.
- **Not tested in this sample:** other browsers, visual comparison, accessibility, load and security.
- These are live public sites, so their owners can change them at any time. In a client engagement, each defect is confirmed with the product owner before it is logged.
