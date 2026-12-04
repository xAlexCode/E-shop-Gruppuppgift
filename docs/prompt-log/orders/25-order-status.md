# 25: Order status on the confirmation page

**Owner:** Orders **Branch:** `ticket-25-order-status` **Date:** 2026-12-04

## Prompts

1. "Read AGENTS.md, docs/PRD.md, docs/ER.md, docs/tickets/orders.md and the relevant existing code and tests. Follow all acceptance criteria for ticket 25. Preserve the existing design and order details. Use visibleOrder() for order access control. The confirmation page must never change the order status. Create test orders with each status directly in the database. Verify that new tests fail before implementation. Provide an implementation plan and wait for my approval."
   - Answer/result: The AI proposed changes to three files, including a new client component for clearing the cart.

2. "Approved. Proceed with the implementation of ticket 25 according to your plan. Keep the changes minimal and limited to ticket 25. Preserve the existing design, order details and access control. Verify that the new tests fail before implementation and pass afterward. Run the required integration tests, build and lint, and report the results. Provide clear manual testing instructions. Do not read .env. Do not commit or push anything yet."
   - Answer/result: The AI implemented the order status display, cart clearing and integration tests.

## What we built

- Order confirmation messages for paid, pending and cancelled orders.
- An update link for pending orders.
- A link back to the cart for cancelled orders.
- A client component that clears the cart for paid and pending orders.
- Cart preservation for cancelled orders.
- Read-only order status display.
- Integration tests for order statuses and access control.

## Problems and how we solved them

- The cart provider needs to load its saved items before the cart can be cleared. The client component waits for this before calling clear().
- The webhook is not implemented yet, so we manually changed a test order's status in Supabase to test the cancelled state.

## Our own decisions

- We reused existing test orders where possible.
- We preserved the existing design and order details.
- We manually verified all three order statuses and cart behavior in the browser.
- We checked that opening the confirmation page did not change the order status in Supabase.

## Check

- [x] npm test passes.
- [x] npm run build passes.
- [x] npm run lint passes.
- [x] Checked by hand in the browser.
- [x] Test seen failing once.
