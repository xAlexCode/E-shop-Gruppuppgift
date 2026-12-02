# 15: Order history

**Owner:** Orders   **Branch:** `15-order-history`   **Date:** 2026-12-02

## Prompts

1. "Read AGENTS.md, the PRD, ticket 15 and the relevant design references. Examine the existing code structure, getUser(), the account menu from ticket 05 and the database schema for orders and order_items. Propose a simple implementation plan and integration tests covering all acceptance criteria. Explain how the customer's orders are retrieved, how guest orders are excluded, how the number of bottles is calculated, how orders are sorted and how authentication and navigation are handled. Ticket 14 is implemented on a separate branch but has not yet been merged. Create links to the order confirmation without implementing it again. Follow the existing project structure, avoid unnecessary complexity and identify files belonging to other group members. Do not add libraries, read .env, run setup.sql or modify the database schema or existing shop data. Wait for my approval before writing code."
   - Translated from Swedish.
   - Answer/result: The AI proposed two new files: a Server Component for the order history page and an integration test file. No existing files needed to be changed.

2. "I approve the plan for ticket 15. Implement according to the plan and AGENTS.md. Make sure customers only see their own account orders, guest orders with the same email are excluded, quantities are summed correctly, orders are sorted newest first, the existing account menu is reused and logged-out visitors are redirected to /logga-in. Only create the two proposed files. Do not modify existing files or add libraries. Use and clean up your own test data. Report the test, build and lint results and the required manual browser checks."
   - Translated from Swedish.
   - Answer/result: The AI implemented the order history page and four integration tests. All 60 tests passed.

## What we built

- An order history page at `/konto/ordrar`.
- Customers can view their own account orders.
- Each order displays its date, order number, number of bottles and total.
- Orders are sorted newest first.
- Each order links to its order confirmation at `/order/[uuid]`.
- Guest orders with the same email address are excluded.
- Customers without orders see "Du har inga ordrar än" and a link to `/viner`.
- Logged-out visitors are redirected to `/logga-in`.
- The existing account menu is reused.
- Four integration tests covering order history, access control and the empty state.

## Problems and how we solved them

- Ticket 14 had not yet been merged into main. We implemented the correct order confirmation links and verified their URLs through integration tests. Full navigation will be checked after ticket 14 is merged.
- The Turbopack build failed in the AI environment because it was not allowed to bind to a local port. The standard build was later completed successfully on my local machine.

## Our own decisions

- We chose to start ticket 15 while waiting for approval of the proxy.ts change in ticket 14.
- We kept the implementation limited to two new files without modifying existing functionality.
- We reused the existing account menu and account page design for consistency.
- We required orders to be identified by user ID rather than email address.
- We verified the implementation locally instead of relying only on the AI's results.

## Check

- [x] `npm test` passes: 60 tests across 15 test files.
- [x] `npm run build` passes: 60/60 pages generated locally.
- [x] `npm run lint` passes.
- [x] Checked by hand in the browser: order history, order information, empty state and redirect for logged-out visitors.
- [x] Test seen failing once: all four new tests failed when their corresponding functionality was temporarily broken and passed again after restoration.
- [x] Verified navigation from order history to order confirmation after ticket 14 is merged.
- [x] Final integration check on main: 68 tests across 17 test files passed, and the build generated 62/62 pages successfully.
