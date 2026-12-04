# 24: Pay with Stripe

**Owner:** Orders **Branch:** `ticket-24-stripe-checkout` **Date:** 2026-12-04

## Prompts

1. "Read AGENTS.md, docs/PRD.md, docs/ER.md, docs/tickets/orders.md and the relevant existing code and tests. Follow the acceptance criteria for ticket 24. Reuse existing functions and agreed touchpoints. Keep the implementation as simple as possible. Preserve the existing design and avoid unrelated changes. Do not implement tickets 25, 26 or 27, modify other team members' code without approval, or read .env. Provide an implementation plan covering the files to change, integration tests, manual testing steps and potential issues. Wait for my approval before implementing."
   - Answer/result: The AI proposed changes to four existing files: the order API route, Stripe adapter, checkout form and integration tests.

2. "Approved. Proceed with the implementation of ticket 24 according to your plan. Make sure the Stripe session includes metadata.orderId as specified in the PRD. Keep the existing adapter structure and agreed touchpoints. Do not move or rename files. Keep the changes minimal and limited to ticket 24. Do not read .env. Run the required integration tests, build and lint, and report the results. Provide clear manual testing instructions. Do not commit or push anything yet."
   - Answer/result: The AI implemented Stripe Hosted Checkout and updated the checkout integration tests.

3. "Yes, restore the existing dependencies without changing package.json or package-lock.json. Then continue with the approved implementation plan."
   - Answer/result: The existing Stripe SDK was restored locally without adding new dependencies.

## What we built

- Stripe Hosted Checkout in sandbox mode.
- A checkout form with a "Gå till betalning" button.
- Checkout support for guests and signed-in customers.
- Server-side request validation using Zod.
- Stock validation before creating an order.
- Orders saved with status `pending`.
- Server-side calculation of prices and 59 kr shipping.
- Stripe sessions linked to orders through `metadata.orderId`.
- Redirect to the order confirmation after successful payment.
- Redirect to the cart when payment is cancelled.
- Cart contents preserved during payment.
- Error handling and order cleanup if Stripe fails.
- Nine checkout integration tests.

## Problems and how we solved them

- The Stripe SDK was missing from node_modules. We restored the existing dependency without changing the dependency files.
- Stripe requires a minimum session lifetime of 30 minutes. A 15-second buffer was added to account for request transit time.

## Our own decisions

- We started ticket 24 before design ticket D3 after informing the group.
- We preserved the existing checkout design to avoid unnecessary changes and conflicts.
- We kept the implementation limited to ticket 24.
- We configured Stripe in sandbox mode without enabling real payments.
- We verified the checkout flow manually and checked the saved orders in Supabase.

## Check

- [x] `npm test` passes: 103 tests across 23 test files.
- [x] `npm run build` passes.
- [x] `npm run lint` passes.
- [x] Checked by hand in the browser: empty cart, checkout form, age confirmation, signed-in customer details, guest checkout, Stripe prices and shipping, cancelled payment, successful test payment and insufficient stock.
- [x] Verified pending orders and Stripe session IDs in Supabase.
- [x] Verified that an invalid Stripe key returns 503 and leaves no order or order items behind through an API test.
- [x] Test seen failing once.
