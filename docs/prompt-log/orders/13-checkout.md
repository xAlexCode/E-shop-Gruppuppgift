# 13: Checkout

**Owner:** Orders/Amanda
**Branch:** `13-checkout`
**Date:** 2026-12-01

## Prompts

Translated from Swedish.

1. "I am responsible for Orders (O) and will now implement ticket 13 – Checkout.

   Read AGENTS.md, the PRD, ticket 13 in docs/tickets/orders.md and relevant design materials.

   Examine the existing code structure, CartProvider, the cart, getUser(), the database schema for orders and order_items, and the project's test setup.

   Propose a simple implementation plan and integration tests covering all acceptance criteria.

   Explain:
   - Which files need to be created or modified and why.
   - How checkout retrieves the contents of the cart.
   - How guest purchases and purchases by logged-in customers are handled.
   - How name and email are prefilled for logged-in customers.
   - How the server validates the order and calculates the total using current database prices and shipping.
   - How the order and order items are saved.
   - How the cart is emptied after a successful order.
   - What runs on the server and on the client.
   - Whether any files belonging to other team members need to be modified.

   Follow the existing project structure and the instructions in AGENTS.md. Keep the solution as simple as possible and avoid unnecessary complexity.

   Payment options should be simulated according to the PRD. Do not implement real payments.

   Consider that the order confirmation will be implemented in ticket 14 and order history in ticket 15, but do not implement these tickets now.

   The correction of ticket 12 is handled on a separate branch. Do not attempt to resolve the previous 404 issue within ticket 13.

   Do not add new libraries, read .env, run setup.sql or modify the database schema or existing shop data.

   Do not write any code yet. Wait for my approval of the plan."

2. "The correction of ticket 12 has now been merged into main, and I have updated 13-checkout with the latest main.

   Use the updated codebase when planning ticket 13. The previous 404 issue has been resolved.

   All other instructions in my previous prompt still apply. Wait for my approval before writing code."
   - Answer/result: The agent confirmed that the branch contained the correction of ticket 12 and that the checkout plan was compatible with the updated layout and CartProvider. It proposed creating `app/kassa/page.tsx`, `components/CheckoutForm.tsx`, `app/api/orders/route.ts` and `tests/checkout.test.ts`, and modifying `components/CartProvider.tsx` and `components/CartContents.tsx`.

3. "I approve the plan for ticket 13.

   Implement according to the plan and the instructions in AGENTS.md.

   Make sure that:
   - The server uses current database prices and does not trust prices from the client.
   - The order and order items are saved in the same transaction.
   - The cart is only emptied after a successful order.
   - The order button cannot be used multiple times while the order is being processed.
   - Error messages in the form are displayed in Swedish.
   - Existing cart and age question functionality is preserved.

   Modify only the six proposed files. Do not add new libraries or implement tickets 14 or 15.

   Use only your own test data for integration tests and clean up afterwards according to AGENTS.md.

   Report the results of the tests, build and lint, and explain what I need to check manually in the browser."
   - Answer/result: The agent implemented checkout in the six agreed files. All 52 tests across 13 test files passed, including six new checkout tests. Lint and TypeScript passed. The production build was blocked by Turbopack's execution environment restrictions.

## What we built

- A checkout page at `/kassa`.
- A checkout form supporting guest purchases and purchases by logged-in customers.
- Prefilled name and email for logged-in customers.
- Delivery address fields for name, email, street address, postal code and city.
- Home delivery with a shipping fee of SEK 59.
- Simulated payment options for Kort, Faktura and Swish.
- A mandatory 20-year confirmation checkbox.
- An order summary using current product information from the server.
- `POST /api/orders` for validating and creating orders.
- Server-side calculation of order totals using current database prices.
- A database transaction that saves the order and order items together.
- Account orders linked to the authenticated customer.
- Guest orders without a user ID.
- Orders saved with the status `mottagen`.
- Swedish error messages when an order cannot be completed.
- A disabled order button while the request is being processed.
- A `clear()` function in CartProvider.
- A checkout link on the cart page.
- Automatic cart clearing and navigation to `/order/[uuid]` after a successful order.
- An empty cart message with a link to `/viner`.
- Six integration tests for checkout.

## Problems and how we solved them

- The correction of ticket 12 was initially handled on a separate branch while I started planning ticket 13.
- I merged the correction into main and updated my checkout branch before approving the implementation.
- Codex could not complete the production build because Turbopack was not permitted to open a local port in its execution environment.
- I ran the production build locally, and all 59 pages were generated successfully.
- The age confirmation validation was temporarily disabled to verify that the integration tests could detect an incorrect implementation.
- Both age validation tests failed as expected when the validation was disabled. The correct implementation was restored before running the full test suite.
- I ran the full test suite locally, and all 52 tests across 13 test files passed.
- During manual testing, a successful order redirected to `/order/[uuid]`, which displayed a 404 page because the order confirmation page has not yet been implemented.
- This is expected at this stage because the order confirmation belongs to ticket 14.
- I verified that the cart was emptied after a successful order.
- I also verified that submitting an order without confirming the 20-year checkbox displayed an error and preserved the cart.

## Our own decisions

- Keep the implementation simple and avoid new libraries.
- Reuse the existing CartProvider and product API instead of creating separate checkout state.
- Keep the checkout age confirmation independent of the site's age confirmation cookie.
- Require the server to calculate prices instead of trusting client-side values.
- Save the order and order items in the same database transaction.
- Use the authenticated session to determine whether an order belongs to a customer account.
- Prevent repeated submissions while an order is being processed.
- Only clear the cart after a successful order.
- Preserve existing cart and age question functionality.
- Keep payments simulated according to the PRD.
- Keep the order confirmation and order history separate from checkout.
- Limit the implementation to the six agreed files.
- Run the full test suite and production build locally to verify the implementation.

## Check

- [x] Checkout page and form implemented.
- [x] Guest and logged-in checkout supported.
- [x] Name and email prefilled for logged-in customers.
- [x] Simulated payment options implemented.
- [x] Server-side order validation and price calculation.
- [x] Orders and order items saved in a transaction.
- [x] Account orders linked to the authenticated customer.
- [x] Manually verified that submitting without age confirmation displays an error and preserves the cart.
- [x] Manually verified that a successful order empties the cart.
- [x] Manually verified navigation to `/order/[uuid]`.
- [x] All six checkout integration tests pass.
- [x] Both age validation tests were verified to fail when the validation was intentionally disabled. The correct implementation was restored.
- [x] The full test suite passes (52 of 52 across 13 test files).
- [x] `npm run lint` passes.
- [x] TypeScript check passes.
- [x] `npm run build` passes (59 of 59 pages generated).
