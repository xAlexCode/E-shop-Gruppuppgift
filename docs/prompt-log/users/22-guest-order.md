# 22: Only the owner sees a guest order

**Owner:** Users   **Branch:** `22-guest-order-cookie`   **Date:** 2026-12-04

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. "Do you have everything you need for ticket 22?"
   - Answer/result: The AI checked that ticket 19 was merged and that the empty `setGuestOrderCookie()` and `visibleOrder()` were in `lib/guest-order.ts`. It gave me three questions to decide:
     - Orders' test in `tests/order-confirmation.test.ts` expects a guest order to be shown to anyone with the link, which is exactly what 22 removes. May we change it?
     - Should `visibleOrder` read the cookie itself (A: async, same parameters as in the PRD, all cookie logic in my file) or get the cookie's value as a parameter (B: synchronous, the page reads the cookie)?
     - The cookie's settings (`httpOnly`, `SameSite=Lax`, one hour) can't be tested before 24, since no route sets the cookie yet, and AGENTS.md forbids a route only for a test.
2. "1 yes that's fine. 2. A is good. 3. but can't you put that in ticket 24?"
   - Answer/result: I said yes to changing Orders' test, picked A, and suggested moving the cookie criterion to 24 myself. The AI wrote a plan: build both touchpoints with A, add `await` in Orders' two calls, change Orders' test to send the cookie, a new test file, and move the cookie-settings criterion to ticket 24, which already had "A guest's response sets the cookie `guest_order`".
3. "yes that sounds good, move it to 24"
   - Answer/result: I approved the plan. The AI built A. Every test in the two order test files went red, and the page responded `500` with "syntax error at or near "orders"" in the dev server's log. The cause: postgres.js runs a piece of `sql` as its own query as soon as it is awaited, and an `async` function awaits what it returns. So the database tried to run `orders.id = ... and (...)` on its own. The AI stopped and explained that A can't be built as planned, and suggested B with the cookie logic still in my file: a small `getGuestOrderId()` that reads the cookie, and `visibleOrder(id, userId, guestOrderId)` that stays synchronous.
4. "sounds good"
   - Answer/result: I agreed to switch to B, since it still keeps all the cookie logic in my file, which was why I picked A. The AI built B and changed Orders' two calls to `visibleOrder(..., await getGuestOrderId())`. It updated the touchpoint in the PRD and tickets 22 and 24, with the reason it isn't async. It broke the rule once (every guest order visible) and the 404 test failed, then restored it. `npm test`, `npm run lint` and `npm run build` passed.
5. "check in the database if I added it right, because I don't get the order even though I added the cookie under age_ok"
   - Answer/result: In my hand check I added the cookie in DevTools, but still got 404. The AI read the order from the database (correct, `user_id` empty) and fetched the page from the server: `404` without the cookie and `200` with it. So the code worked, and the problem was in my browser. The dev server's log showed no request for `/order/...` from the browser. It turned out I had copied the id from the terminal together with `❯ `.
6. "now it worked, size is 47 on the cookie"
   - Answer/result: With the clean id, the order showed. I checked the cookie's size in DevTools: 47 = `guest_order` (11) + the id (36), so no extra characters. The AI listed the two checks left: another id in the cookie, and an account order as the logged-in owner.

## What we built
- A guest order on `/order/[uuid]` is shown only when the browser's cookie `guest_order` holds its id; without it, or with another order's id, the page responds `404`
- An account order is still shown only to its logged-in owner
- `setGuestOrderCookie(orderId)` sets `guest_order`: `httpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, one hour. Orders calls it from `POST /api/orders` in 24
- `getGuestOrderId()` reads the cookie, and `visibleOrder(orderId, userId, guestOrderId)` is the rule in the query

## Problems and how we solved them
- **A didn't work.** I first chose to make `visibleOrder()` async and read the cookie inside it, to keep the PRD's two parameters. But postgres.js runs a piece of `sql` as its own query when it is awaited, and an async function always awaits what it returns, so the page crashed with `500`. → I switched to B: `visibleOrder()` stays synchronous and gets the cookie's value as a third parameter from `getGuestOrderId()`. The cookie's name and the rule are still only in my file, which was why I wanted A. The PRD's touchpoint and tickets 22 and 24 were updated, with the reason written down so nobody tries A again.
- **The cookie's settings couldn't be tested in 22.** No route sets the cookie until 24, and AGENTS.md forbids a route only for a test. → We suggested moving the criterion about `httpOnly`, `SameSite=Lax` and one hour to ticket 24, where `POST /api/orders` sets the cookie.
- **Orders' test expected the old behaviour.** It checked that a guest order was shown to anyone with the link. → With the group's OK, the test now sends the cookie, and was renamed to "shows a guest order in the browser that placed it".
- **My hand check gave 404 at first.** I had copied the id from the terminal together with `❯ `, so the URL pointed at an order that doesn't exist. → I pasted the clean id. Checking the order in the database and fetching the page from the server first showed that the code was right, so I looked in the browser instead of changing the code.

## Our own decisions
- B instead of A, after A turned out not to work with postgres.js (see above)
- The cookie-settings criterion moved to ticket 24, my suggestion, instead of adding a route only for a test
- The comparison is `orders.id::text = ${guestOrderId}`, so a cookie that isn't a valid uuid gives `404` instead of a database error
- I tell Orders about the new third parameter and the moved criterion

## Check
- [x] `npm test` passes (21 files, 90 tests)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: a guest order (`test-gastorder`) gave 404 without the cookie, was shown with `guest_order=<id>` in DevTools, gave 404 with another id, and an account order was still shown to the logged-in owner
- [x] Test seen failing once: changed the rule to show every guest order, and the 404 test failed with "expected 200 to be 404"
