# 26: The Stripe webhook

**Owner:** Orders
**Branch:** ticket-26-stripe-webhook
**Date:** 2026-12-07

## Prompts

1. Asked Codex to read the project documentation, existing code and tests, and provide an implementation plan for ticket 26 without modifying any files.
   - **Answer/result:** Codex proposed four files and a solution using the existing Stripe adapter, payment functions, stock functions, Resend and Algolia touchpoints.

2. Approved the implementation plan and asked Codex to verify failing tests before implementation, database rollback, independent provider failure handling, integration tests, build and lint.
   - **Answer/result:** Four webhook tests failed before implementation and passed afterward. All 121 tests, build and lint passed.

3. Asked Codex to verify Barolo's stock in Algolia before and after a manual Stripe purchase.
   - **Answer/result:** Stock decreased from 24 to 22 in both Supabase and Algolia.

4. Asked Codex to investigate why email_sent_at was NULL after the manual purchase.
   - **Answer/result:** Pippi's email address does not match the recipient required by the documented Resend test setup. The exact rejection could not be confirmed from the server logs.

5. Asked Codex to replay the original completed event.
   - **Answer/result:** The webhook returned 200. Stock, order status and timestamps remained unchanged.

6. Asked Codex to expire the unpaid checkout session through the Stripe API.
   - **Answer/result:** The webhook returned 200, the order became cancelled, and stock remained unchanged in both Supabase and Algolia.

## What we built

- A Stripe webhook endpoint at `/api/webhooks/stripe`.
- Signature verification using the raw request body.
- Order payment and stock updates within the same database transaction.
- Protection against duplicate stock deductions and confirmation emails.
- Independent error handling for Resend and Algolia.
- Cancellation of pending orders when Stripe checkout sessions expire.
- Integration tests covering webhook behavior and error cases.

## Problems and how we solved them

- Stripe CLI and Homebrew were not installed. Installed both and authorized Stripe CLI for the Korka Upp sandbox.
- Stripe CLI required explicit event selection. Configured the listener for `checkout.session.completed` and `checkout.session.expired`.
- The manual purchase with Pippi did not produce a confirmation email. The documented Resend setup requires an approved recipient. No code changes were made because the recipient restriction is the likely cause.
- Used the Stripe API to expire an unpaid checkout session without waiting for automatic expiration.

## Our own decisions

- Reused existing adapters and agreed touchpoints without adding dependencies.
- Included a concurrent delivery test to verify that an order is processed only once.
- Purchased two bottles during manual testing to verify the exact stock deduction.
- Kept ticket 27 outside the implementation.
- Deferred manual email delivery verification with the approved recipient and Vercel verification.

## Check

- [x] Test seen failing once
- [x] Integration tests pass
- [x] Build passes
- [x] Lint passes
- [ ] All manual acceptance criteria verified