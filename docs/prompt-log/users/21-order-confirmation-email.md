# 21: Order confirmation email

**Owner:** Users   **Branch:** `21-order-confirmation-email`   **Date:** 2026-12-04

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. "Do you have everything you need for ticket 21?"
   - Answer/result: The AI checked that ticket 19 was merged (the `email_sent_at` column, the empty `sendOrderConfirmation()` and `RESEND_API_KEY` in `.env.example`). It asked whether the key was in `.env`, which it never reads, and whether my Resend account had the same address as the demo customer. It suggested an adapter that returns Resend's email id, so the test can show that the same idempotency key gives only one email.
2. "Should I create a new user with my real email in the project?"
   - Answer/result: I wasn't sure how to get a customer with the right address. The AI said to create a free account with the same address as a customer account in the shop, since Resend without our own domain only sends to the account's address. The tests keep using `delivered@resend.dev`, so the dummy test accounts stay. My real address is only in Supabase and Resend, never in the code.
3. "Sounds good, let's go" (after the plan)
   - Answer/result: I approved the plan. The AI wrote `lib/resend.ts`, `lib/email.ts` and `tests/order-confirmation-email.test.ts`. It broke the code once by removing the line that sets `email_sent_at`, and the first test failed with "expected null not to be null". Then it ran `npm test`, `npm run lint` and `npm run build`.
4. "I placed an order, it's #1725"
   - Answer/result: I placed an order as the demo customer. The AI called `sendOrderConfirmation()` for the order from a temporary test file, which it deleted right after. `email_sent_at` went from empty to set. I saw the email in my inbox, under Emails in Resend, and the time in Supabase.
5. "Wrote re_wrong instead of the key,run again"
   - Answer/result: I wanted to see what happens with a wrong key. The AI said to comment out the real key first, since Resend only shows it once. With `re_wrong` the function threw "Resend answered 401", and `email_sent_at` stayed at the time from the first run.
6. "I changed the Resend key back, you can write it in the prompt log"
   - Answer/result: I put the real key back in `.env`, and the AI added this step to the prompt log.

## What we built
- `sendOrderConfirmation(orderId, idempotencyKey)` sends "Orderbekräftelse #<order number> | Korka Upp" to the email on the order, with the wines, quantity, unit price, shipping and total
- `email_sent_at` is set only after Resend has accepted the email; on any failure the function throws and the column stays as it was
- `lib/resend.ts` is the only code that talks to Resend: `fetch`, a 5-second time limit and the idempotency key

## Problems and how we solved them
- The function returns nothing, so a test couldn't see that the same key gives only one email → the adapter returns Resend's email id, and the test sends twice with the same key and compares the ids
- Resend without our own domain only sends to the account's address → I made my own customer account in the shop with the same address as my Resend account, the demo customer, for the hand check

## Our own decisions
- No greeting with the customer's name, so no text the customer typed goes into the email's HTML
- The function doesn't check that the order is `paid`: the webhook (26) calls it after payment, and the route in 30 checks the status itself
- Zod is not used in this ticket, since nothing comes in from the browser

## Check
- [x] `npm test` passes
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand: I placed an order as the demo customer, saw the email in my inbox, one email under Emails in Resend, `email_sent_at` set in Supabase, and with a wrong key an error and `email_sent_at` unchanged
- [x] Test seen failing once: removed the line that sets `email_sent_at`, and the first test failed
