# Diagnosis report: Sauce Demo shop and Restful Booker API

**Type:** sample ReleaseOak engagement on public practice applications. Not a client project.
**Prepared by:** ReleaseOak, 30 November 2026.
**Applications:** [Sauce Demo](https://www.saucedemo.com) (practice web shop by Sauce Labs) and [Restful Booker](https://restful-booker.herokuapp.com) (practice booking API). Both are built for testers, and several Sauce Demo accounts are faulty on purpose. That makes them a fair stand-in for a real product with real defects.
**Tooling:** Playwright 1.65 (TypeScript), Chromium, GitHub Actions.

---

## 1. Summary

| | Result |
|---|---|
| Release-critical regression checks written | 14 (9 web, 5 API) |
| Regression result | **14 / 14 passed**, about 21 s locally |
| Diagnosis checks (4 journeys x 5 accounts) | 20 run: 12 passed, **8 failed** |
| Failures caused by the tests themselves | **0** |
| Application defects found | **7** (3 high, 3 medium, 1 low) |
| Performance risk found | **1** (login about 5.1 s for one account, about 60x slower than normal) |

**Bottom line:** the core purchase journey works for a normal shopper and is now guarded on every push. But four of the five "account variants" break at least one release-critical journey. Two of the defects would cost money or orders in a real shop: the price shown is not the price charged, and an order can't be completed.

## 2. What was in scope

- **Web:** login (valid, locked-out, wrong password, direct URL without login), cart count, two-item checkout with total = item total + tax, postal-code validation, sort by price and by name.
- **API:** health check, create and read back a booking, update with and without an auth token, delete and confirm it's gone. Each test creates its own booking, so no test depends on shared data.
- **Diagnosis:** four release-critical journeys (distinct product images, price sort, add then remove from cart, full checkout) run as each demo account.

**Out of scope:** other browsers, visual pixel comparison, accessibility, load testing, security testing.

## 3. Findings

Every failure was classified as one of three causes. That separation tells a team where to send each problem.

- **App defect:** the product behaves wrongly.
- **Test issue:** the check itself is wrong or fragile.
- **Environment:** the data, network or setup is at fault.

All 8 failures were app defects.

| # | Severity | Account | Finding | Evidence |
|---|---|---|---|---|
| F1 | **High** | visual_user | **Price shown is not the price charged.** The product list and cart show the backpack at $37.97, but checkout charges the catalogue price of $29.99. All six listed prices differ from the catalogue. | Probe: listed $37.97, cart $37.97; checkout item total $29.99 (diagnosis checkout test passed on item total 29.99); standard_user lists $29.99. |
| F2 | **High** | error_user | **Order cannot be completed.** "Finish" on the overview page does nothing; the shopper stays on checkout step two and two 401 (Unauthorized) errors appear in the browser console. | Diagnosis test: "thank you" header not found; probe: URL stays at `checkout-step-two.html`, console shows 2 x 401. |
| F3 | **High** | problem_user | **Checkout form scrambles input.** Typing the last name overwrites the first-name field, and the last name stays empty, so checkout is blocked with "Last Name is required". | Probe: first = "Verma", last = "", then error "Last Name is required". |
| F4 | Medium | error_user | **Required-field check is bypassed.** The last-name field refuses input, yet "Continue" moves on to the overview with the field empty. This is the opposite failure to F3, and bad data reaches the order. | Probe: lastName value "" and the shopper still reaches step two. |
| F5 | Medium | problem_user, error_user | **Item can't be removed from the cart.** After "Remove", the cart badge still shows 1. | Diagnosis tests: badge expected 0, received 1 (both accounts). |
| F6 | Medium | problem_user, error_user, visual_user | **Price sort doesn't sort.** problem_user: the order is unchanged. error_user: the order is unchanged and an alert says "Sorting is broken!". visual_user: the order doesn't match the displayed prices (linked to F1). | Diagnosis tests; probe shows identical order before and after for problem_user and error_user, plus the alert text. |
| F7 | Low | problem_user | **Every product shows the same broken image.** All six products load the same "404" placeholder image. | Diagnosis test: 6 image sources, 1 distinct (`sl-404-*.jpg`). |
| P1 | Risk | performance_glitch_user | **Login takes about 5.1 s,** against about 80 ms for other accounts, consistently over 3 runs. | Probe: 5108, 5114, 5106 ms vs 73-89 ms. |

## 4. Why P1 matters for test stability

P1 isn't a functional bug, but this pattern produces "flaky" tests in real suites:

- **A fixed `sleep(3000)` after login fails every time** for this account. A `sleep(6000)` would pass while adding 6 s to every test, for every user.
- This suite uses **web-first waits** instead: it waits for the "Products" title and the inventory URL, so it continues as soon as the page is ready. All 4 journeys passed for this account.
- **Remaining margin:** 5.1 s against a 7 s assertion timeout. If the slowdown grows, these tests will start failing intermittently. The right fix is in the app (find the 5 s delay), not a bigger timeout. If a real client wanted it, we'd also add a login-time budget check that fails loudly above an agreed limit, so it never shows up as an unexplained intermittent failure.

## 5. Recommendations, in order

1. **F1, price mismatch:** block release. Add a check that the listed price equals the checkout price for every product. This suite already proves the gap.
2. **F2 and F4, checkout completion and validation:** fix the 401 on order submission. Add server-side validation so an order with an empty required field is rejected.
3. **F3 and F5, form and cart wiring:** these look like mis-bound fields and buttons. Each one is a one-line check to keep in the regression suite once fixed.
4. **P1, slow login:** profile the login path for the affected account, then add a time-budget check.
5. **Promote the diagnosis journeys into the regression gate once each defect is fixed,** so they can't come back.

## 6. What's delivered

- Runnable tests in this repository: `tests/ui`, `tests/api`, `tests/diagnosis`.
- A CI pipeline (`.github/workflows/playwright.yml`). Regression gates every push and pull request. Diagnosis runs alongside it but never blocks.
- HTML reports with screenshots on failure and traces on retry, uploaded as CI artifacts.
- A run guide: [README.md](README.md).

## 7. Known limitations of this sample

- Sauce Demo's faulty accounts are deliberate. In a client engagement, each finding would be confirmed with the product owner before it is logged as a defect.
- Results come from local runs on 30 November 2026 against live public sites, which their owners can change at any time.
- Chromium only. Adding Firefox and WebKit is a one-line config change, but it doubles run time.
