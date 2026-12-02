# 14: The order confirmation

**Owner:** Orders   **Branch:** `14-order-confirmation`   **Date:** 2026-12-02

## Prompts

1. "Read AGENTS.md, the PRD, ticket 14 and the relevant design references. Examine the existing code structure, the implementation of ticket 13, getUser() and the database schema for orders and order_items. Propose a simple implementation plan and integration tests covering all acceptance criteria. Explain how order information is retrieved, how guest and account orders are handled, how ownership is verified and how stored prices are used. Make sure unauthorized visitors receive an actual HTTP 404 response, taking Cache Components and the previous streaming issue into account."
   - Translated from Swedish.
   - Answer/result: The AI proposed a Server Component for the order confirmation, a shared access control function, an additional check in proxy.ts and integration tests.

2. "Follow the existing project structure and AGENTS.md. Keep the solution simple and avoid unnecessary complexity. Do not implement ticket 15 or change functionality belonging to other group members. Do not add libraries, read .env, run setup.sql or modify the database schema or existing shop data. Do not write code yet. Wait for my approval."
   - Translated from Swedish.
   - Answer/result: The AI confirmed that it was waiting for approval and that no project files had been changed.

3. "Who is responsible for proxy.ts according to the project documentation? Is it a shared file or does it belong to Users (A)?"
   - Translated from Swedish.
   - Answer/result: The AI checked the documentation and confirmed that proxy.ts belongs to Users because it was created as part of ticket 02.

4. "I approve the plan for ticket 14. I will inform Alexandra about the necessary change to proxy.ts before merging into main. Implement according to the plan and AGENTS.md. Make sure the proxy change only affects /order/[uuid], preserves the existing authentication logic and returns an actual HTTP 404 without exposing order information. Use stored prices and preserve the existing checkout and age confirmation functionality. Only change the four proposed files. Do not add libraries or implement ticket 15. Use and clean up your own test data. Report the test, build and lint results, manual browser checks and the exact changes to proxy.ts."
   - Translated from Swedish.
   - Answer/result: The AI implemented the order confirmation, access control and integration tests. All 60 tests passed, including the existing authentication, checkout and age confirmation tests.

## What we built

- An order confirmation page at `/order/[uuid]`.
- The page displays the order number, date, wines, quantities, unit prices, shipping, total, payment method and delivery address.
- Guest orders can be opened by anyone with the order link.
- Guest orders display a message encouraging the customer to create an account, with a link to `/registrera`.
- Account orders can only be viewed by the logged-in owner.
- Unauthorized visitors receive an actual HTTP 404 response without any order information.
- Stored unit prices, shipping costs and totals are used instead of current product prices.
- Four integration tests covering order information and access control.

## Problems and how we solved them

- Cache Components and streaming could cause unauthorized requests to return HTTP 200 instead of 404. We added an order-specific access check in `proxy.ts` before page rendering begins. The page also performs its own access check.
- The required change affected a file belonging to Users (A). We kept the change limited to order URLs and preserved the existing authentication logic. The change needs to be communicated to the file owner before merging.
- The standard Turbopack build failed in the AI environment because it was not allowed to bind to a local port. A Webpack build succeeded, and the standard Turbopack build was later verified locally.
- To confirm that the HTTP status was correct in production, we started the local production build and used curl to request an account order without an authenticated session. The response was HTTP 404.

## Our own decisions

- We specifically required an actual HTTP 404 response because of the previous streaming issue in ticket 12.
- We kept the implementation limited to four files and avoided adding new libraries or API routes.
- We required the existing authentication, checkout and age confirmation functionality to remain unchanged.
- We chose to verify the HTTP 404 response in the local production build rather than relying only on development tests.
- We kept ticket 15 separate from this implementation.

## Check

- [x] `npm test` passes: 60 tests across 15 test files.
- [x] `npm run build` passes: 62/62 pages generated locally using Turbopack.
- [x] `npm run lint` passes.
- [x] Checked by hand in the browser: guest checkout, authenticated checkout and order confirmation.
- [x] Verified an actual HTTP 404 response for an unauthenticated request to an account order in the local production build.
- [x] Test seen failing once: the AI temporarily changed the unauthorized response status from 404 to 200. The test failed as expected and passed again after the correct status was restored.
