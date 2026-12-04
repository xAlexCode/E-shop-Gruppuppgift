# 30: Order status and "Skicka igen"

**Owner:** Users   **Branch:** `30-order-status-resend-email`   **Date:** 2026-12-04

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. "Hi, do you have everything you need for ticket 30?"
   - Answer/result: I started by asking instead of saying "build it", so I could check the scope first. The AI checked that my ticket 21 was merged (`sendOrderConfirmation()` and `email_sent_at`), that `zod` was installed, and that the touchpoints in the PRD already let me add the status and the button to Orders' page `/konto/ordrar`. It wrote a plan in five parts: the route, a small client component for the button, the status on the page, one test file and this log. It also said what it couldn't test automatically: `503` needs a wrong Resend key, so that part is checked by hand. It ended with two questions: may the test orders go to `delivered@resend.dev` even though they belong to the test account, and should I tell Orders that I'm changing their page?
2. "Yes, that's fine"
   - Answer/result: I answered yes to both and approved the plan. The AI created the branch, wrote the code and the test, and ran the test, which passed. Then it broke the code on purpose by skipping the one-minute check, and the test failed with "expected 200 to be 429", so I know the test really checks something. After that it ran the whole suite (100 tests), lint and the build, and gave me four steps to check by hand, "as the demo customer".
3. "Which one is the demo customer?"
   - Answer/result: I didn't remember what "the demo customer" meant. The AI explained that it's my own customer account with the same email as my Resend account, which I created in ticket 21, and not the test account in `TEST_USER_EMAIL`: Resend without our own domain only sends to the account's address, so only then does the email reach a real inbox. It had tried to check my order's status itself but its query failed, so it asked me to log in and look: the button only shows on paid orders.
4. "Oh sorry! Logged in, and there's only #1725, which says Väntar på betalning"
   - Answer/result: The AI explained that this is expected: the Stripe webhook that marks an order as paid is ticket 26, which isn't built yet, so no order can become paid. It suggested setting only my order #1725 to `paid` in the database, as if the webhook had run, and showed the exact SQL. It didn't run it before I said OK, since it changes the shop's own data.
5. "ok, go"
   - Answer/result: The AI set #1725 to `paid` with `paid_at = now()`; only that row changed. I reloaded `/konto/ordrar`: #1725 showed "Betald" and "Skicka igen". I clicked, got "Mejlet är skickat", and a second click right after showed "Vänta en minut innan du skickar igen." Then I put `re_wrong` as the Resend key in `.env`.
6. "Restart the dev server and check"
   - Answer/result: The AI restarted the server and checked, without reading `.env`, that Resend said `401` to the key, so the server really ran with the wrong key. It also saw that #1725 had got `email_sent_at` from my first click. Then I clicked "Skicka igen" again.
7. "The email couldn't be sent, perfect, I've changed the Resend key back"
   - Answer/result: The page showed "Mejlet kunde inte skickas just nu." The AI restarted the server again, checked that Resend accepts the real key, and that `email_sent_at` on #1725 hadn't changed after the failed try.

## What we built
- `/konto/ordrar` shows each order's status: "Betald", "Väntar på betalning" or "Avbruten"
- Paid orders have the button "Skicka igen". It is disabled while it sends, then shows "Mejlet är skickat", "Vänta en minut innan du skickar igen." or "Mejlet kunde inte skickas just nu."
- The route checks, in order: the id with Zod (`400`), the login (`401`), that the order is my own (`404`, which also covers guest orders), that it is paid (`409`), that the last email is more than a minute old (`429`), and then sends with a new idempotency key (`503` if Resend fails)

## Problems and how we solved them
- I had no paid order to check by hand, since the webhook (26) isn't built → the AI set only my order #1725 to `paid`, after asking me first
- To test "someone else's order", the test needs a second customer → it registers a `test-…@example.com` account, tries the test account's paid order with it, and deletes the account in `afterAll`

## Our own decisions
- I said yes to the test orders going to `delivered@resend.dev`, so no real person gets test emails
- The touchpoints already allow me to add the status and the button to Orders' page, so we didn't need to ask them first
- The button is outside the order's link, so a click sends the email and doesn't open the order
- The database compares `email_sent_at` with `now()`, so the app's clock doesn't matter
- `503` isn't in the automated test, since the test can't change the dev server's key; I checked it by hand with a wrong `RESEND_API_KEY`

## Check
- [x] `npm test` passes
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: logged in as the demo customer, #1725 shows "Betald" and "Skicka igen"; a click showed "Mejlet är skickat" and set `email_sent_at`; a second click showed "Vänta en minut innan du skickar igen."; with a wrong Resend key a click showed "Mejlet kunde inte skickas just nu." and `email_sent_at` stayed the same
- [x] Test seen failing once: skipped the one-minute check, and the test expected `429` but got `200`
