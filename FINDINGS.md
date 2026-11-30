# Findings report: Sauce Demo shop and Restful Booker API

**Type:** sample ReleaseOak engagement on public practice applications, not a client project.
**Prepared by:** ReleaseOak, 30 November 2026.
**Applications:** [Sauce Demo](https://www.saucedemo.com), a practice web shop by Sauce Labs, and [Restful Booker](https://restful-booker.herokuapp.com), a practice booking API.
**Tooling:** Playwright 1.65 (TypeScript), Chromium, GitHub Actions.

> **Read this first.** Sauce Demo ships accounts that are faulty on purpose, so the web findings below are planted defects. We use them to show *how* we find, classify and report defects, not to claim we discovered them. The API finding is real behaviour of the public Restful Booker service.

---

## 1. Summary

| | Result |
|---|---|
| Regression suite | **12 / 12 passed** (5 web + 5 API scenarios; Playwright counts U2 as 2 tests and 1 login set-up step) |
| Findings run | the 4 customer journeys replayed as 4 faulty accounts: 16 checks, **7 fail as expected** (one per known defect and journey). Playwright reports 20 tests: these 16 plus 4 login set-up steps |
| Repeatability | identical result in 3 consecutive local runs, 30 Nov 2026 |
| Failures caused by the tests themselves | **0** |
| Defects found | **4 functional** (3 high, 1 medium) and **1 performance** |

**Bottom line:** the normal purchase journey works and is now checked on every pull request. Three account types break the purchase journey in ways that would cost money or orders in a real shop. One of them charges a different price from the one shown.

## 2. How every failure is classified

Every failure gets exactly one cause, which tells the team who should fix it:

- **App defect:** the product behaves wrongly. The product team fixes it.
- **Test issue:** the check itself is wrong or fragile. We fix it, at our cost.
- **Environment:** data, network or setup is at fault. Ops or whoever owns the environment fixes it.

In this run all 7 failures were **app defects**.

## 3. Findings

Every finding is produced by an automated test and listed in the known-defect register, `src/data/known-defects.ts`. Run `npm run test:findings` to reproduce: each finding shows as *expected to fail* ("x") with its error message, and the run stays green as long as the defects behave as documented. The [published findings report](https://hgupta792.github.io/releaseoak-playwright-sample/findings/) has the screenshot, trace and video for each one.

| # | Severity | Account | Finding | Caught by | Evidence (local runs, 30 Nov 2026) |
|---|---|---|---|---|---|
| F1 | **High** | visual_user | **The price shown is not the price charged.** The product list shows a different, changing price for the backpack on every page load. The cart and checkout charge the catalogue price of $29.99. | U5, U3 | Listed $10.62, $10.12 and $9.39 in three runs; cart $29.99. Two-item order: list totals $87.00 / $49.68 / $159.46, charged $45.98. |
| F2 | **High** | problem_user, error_user | **"Add to cart" silently fails for some products.** Clicking "Add to cart" on the Bolt T-Shirt does nothing: no error, the badge stays at 1, the button doesn't change. | U3 | Cart badge expected "2", received "1"; screenshot shows the T-Shirt button unchanged. |
| F3 | **High** | problem_user | **The checkout form scrambles input, so no order can be placed.** Typing a last name overwrites the first-name field, and checkout stops with "Last Name is required" even when the customer filled it in. | U4, U5 | U4 expected "Postal Code is required", received "Error: Last Name is required"; U5 stuck on `checkout-step-one.html`. |
| F4 | Medium | performance_glitch_user | **Login takes over 5 seconds.** That is above the 3-second budget. `standard_user` passes the same check in the regression run. | U1 | 5,238 ms, 5,250 ms and 5,238 ms in three runs. |
| F5 | Medium | API (all callers) | **Wrong credentials get "200 OK" instead of "401 Unauthorized".** No token is issued, so access stays blocked. But a client or monitoring tool that relies on the status code treats a failed login as a success. | A4 | Status 200 with body `{"reason":"Bad credentials"}`. The test is marked *expected to fail* with this ID, so the suite stays green and turns red the day the API is fixed. |

## 4. Why F4 matters for test stability

F4 isn't a functional bug, but it is the classic cause of "flaky" tests:

- A fixed `sleep(3000)` after login **fails every time** for this account. A `sleep(6000)` passes but adds 6 seconds to every test, for every user.
- This suite uses **web-first waits**: it continues as soon as the product list is visible, so the other journeys still pass for this account.
- The slowness is caught on purpose by an **explicit time budget** (`LOGIN_BUDGET_MS`, default 3,000 ms). It fails with the measured time in the message instead of showing up as a random timeout.

## 5. Recommendations, in order

1. **F1, price mismatch:** block release. U5 already proves the gap and will confirm the fix.
2. **F2 and F3, cart and checkout form:** mis-wired buttons and fields. Each one is already covered by a regression scenario that will stop it coming back.
3. **F5, login status code:** return 401 for wrong credentials, then remove the `test.fail()` marker in A4.
4. **F4, slow login:** profile the login path for the affected account and keep the time budget in the regression suite.
5. **Promote:** when a defect is fixed, its test passes, the findings run turns red ("expected to fail, but passed"), and the entry is removed from `src/data/known-defects.ts`. Once an account has no entries left, its journeys can join the regression check.

## 6. Scope

- **In scope:** login (valid, locked out, wrong password, time budget), cart, two-item checkout with total = items + tax, postal-code validation, price consistency from list to cart to charge. Booking API: contract (response shape), create and read, partial update, refusal without a token, wrong credentials, delete.
- **Out of scope for this sample:** other browsers, visual comparison, accessibility, load and security testing. Each is a separate, priced add-on in a real engagement.

## 7. Limitations

- The Sauce Demo faulty accounts are deliberate (see the note at the top). In a client engagement each finding is confirmed with the product owner before it is logged as a defect.
- Results come from live public sites, which their owners can change at any time.
- Chromium only. Adding Firefox and WebKit is a config change that roughly doubles run time.
