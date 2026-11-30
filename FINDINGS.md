# Defect report: Sauce Demo shop and Restful Booker booking service

**Prepared by:** ReleaseOak, 30 November 2026.
**What was tested:** [Sauce Demo](https://www.saucedemo.com), a practice online shop, and [Restful Booker](https://restful-booker.herokuapp.com), a practice hotel booking service. Both are public sites built for testers.

> **Please note:** Sauce Demo includes login names that are broken on purpose, so testers can practise finding defects. Defects 1–4 below come from those login names; we show *how* we find and report defects, not claim to have discovered them. Defect 5 is real behaviour of the public Restful Booker service.

## Summary

- **For a normal customer, everything important works.** All 11 automatic checks pass, and they now run on every proposed change.
- **We found 5 defects.** Three are serious: in a real shop they would lose money or orders.
- **Every defect comes with proof:** the check that caught it, a screenshot and a video. Each one appeared the same way in 4 runs in a row.

## The 5 defects

| | How serious | What is wrong | What it would cost a real business |
|---|---|---|---|
| **Defect 1** | **High** | **The price shown is not the price charged.** The product list shows a different price for the same backpack every time the page loads ($10.62, $10.12, $9.39), but checkout always charges $29.99. | Customers are overcharged; trust and possibly legal problems. |
| **Defect 2** | **High** | **"Add to cart" does nothing for one product.** Clicking it on the Bolt T-Shirt shows no error, but the item is never added. | Lost sales without anyone noticing. |
| **Defect 3** | **High** | **The checkout form mixes up the name fields.** The last name typed by the customer lands in the first-name box, so the form says "Last Name is required" and the order can't be placed. | No orders at all from affected customers. |
| **Defect 4** | Medium | **Logging in takes over 5 seconds**, against a limit of 3 seconds. Measured at 5.24, 5.25 and 5.24 seconds. | Customers give up before they reach the shop. |
| **Defect 5** | Medium | **The booking service answers "OK" to a wrong password.** It correctly refuses to log the user in, but the status code says "200 OK" instead of "401 Unauthorized". | Other apps and monitoring tools treat a failed login as a success, which hides attacks and bugs. |

## Where to see each defect

The faulty-users run (`npm run test:faulty-users`) ran 4 website checks again for each of Sauce Demo's broken login names. 7 of those runs failed, and each failure points to one of the defects above. Click a check to open it in the [faulty users report](https://hgupta792.github.io/releaseoak-playwright-sample/findings/), then click the red row to see the error, a screenshot and a video.

| Login name used | Check that failed | What happened | Defect |
|---|---|---|---|
| visual_user | [The customer is charged the price shown on the product list](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+visual_user+charged) | Listed at $10.62, cart says $29.99 | 1 |
| visual_user | [A customer buys two items and pays the item total plus tax](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+visual_user+buys) | Listed prices add up to $87.00, charged $45.98 | 1 |
| problem_user | [A customer buys two items and pays the item total plus tax](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+problem_user+buys) | Second item never reached the cart | 2 |
| error_user | [A customer buys two items and pays the item total plus tax](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+error_user+buys) | Second item never reached the cart | 2 |
| problem_user | [Checkout stops when the postal code is missing](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+problem_user+postal) | Said "Last Name is required" although it was typed | 3 |
| problem_user | [The customer is charged the price shown on the product list](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+problem_user+charged) | Stuck on the name and address form | 3 |
| performance_glitch_user | [A customer can log in and sees the products within the time limit](https://hgupta792.github.io/releaseoak-playwright-sample/findings/#?q=s:failed+performance_glitch_user+limit) | Login took 5.2 seconds | 4 |

Defect 5 is caught by the booking-service check "A wrong password is rejected with 401 Unauthorized". It is marked as a known failure, so the critical checks (`npm run test:critical`) stay green until the service is fixed.

**Why does one defect cause two failures?** A single fault can break more than one journey. For example, a wrong price breaks both the price check and the two-item purchase.

## What to fix first

1. **Defect 1 (wrong price):** stop the release until it is fixed.
2. **Defects 2 and 3 (cart button, checkout form):** fix next. The checks will stop them from coming back.
3. **Defect 5 (wrong status code):** return "401 Unauthorized" for a wrong password.
4. **Defect 4 (slow login):** find what causes the 5-second delay.

## How we decide whose problem a failure is

| Cause | Meaning | Who fixes it |
|---|---|---|
| Product defect | The website or service behaves wrongly | The product team |
| Test problem | The check itself is wrong or unreliable | ReleaseOak, at our own cost |
| Environment problem | Test data, network or servers are at fault | Whoever runs that environment |

All 7 failures in this report are product defects.

## What was and wasn't tested

- **Tested:** logging in, the shopping cart, checkout totals, required checkout fields, price consistency, and creating, reading, changing and deleting bookings, including who is allowed to do it.
- **Not tested in this sample:** browsers other than Chrome, visual design, accessibility, heavy traffic and security.
- These are live public sites that their owners can change at any time. In a client project, every defect is confirmed with the product owner before it is reported.
