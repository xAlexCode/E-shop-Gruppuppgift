# 03: Has purchased

**Owner:** Orders/Amanda
**Branch:** `03-has-purchased`
**Date:** 2026-11-30

## Prompts

Translated from Swedish.

1. "I am responsible for Orders (O) and will start with ticket 03.

   Read AGENTS.md, the PRD, the ER diagram and ticket 03. Examine the existing code structure, database structure and test setup.

   Suggest a simple plan for implementing hasPurchased(userId, productId) and the associated tests according to the ticket's acceptance criteria.

   Explain which files need to be created or modified and why.

   Follow the existing project structure and the instructions in AGENTS.md. Do not read .env, run setup.sql or modify the database schema or existing shop data.

   Do not write any code yet. Wait for my approval of the plan."
   - Answer/result: The AI proposed creating `lib/orders.ts` and `tests/orders.test.ts` with a parameterized SQL query and three integration tests using separate test data.

2. "I approve the plan. Implement ticket 03 according to the plan and follow the instructions in AGENTS.md. Do not modify any files other than those required for this ticket.

   Then explain the code and report the results of the tests, build and lint."
   - Answer/result: The AI implemented the function and the three integration tests in the two agreed files. All three tests for ticket 03 passed.

## What we built

- The function `hasPurchased(userId, productId)` in `lib/orders.ts`, which returns `true` or `false` depending on whether the customer has purchased the wine.
- The function uses `SELECT EXISTS` and joins the `orders` and `order_items` tables.
- Guest orders with the same email address are excluded.
- Three integration tests in `tests/orders.test.ts` cover all acceptance criteria.
- The function is available for Products to use in ticket 09.

## Problems and how we solved them

- When running the full test suite, five tests failed because `/viner` and `/logga-in` returned 404. This was likely caused by the Next.js cache after the translation and route changes. I stopped the dev server, ran `rm -rf .next` and restarted it with `npm run dev`. Both pages then worked, and all tests passed.
- Codex could not complete the build due to restrictions in its execution environment related to Google Fonts and Turbopack. I ran `npm run build` locally instead, which succeeded.
- No additional code changes were needed to resolve these problems.

## Our own decisions

- Approved using `SELECT EXISTS` because the function only needs to return a boolean.
- Limited the implementation to two new files to avoid affecting existing functionality.
- Approved direct database integration tests instead of creating an unnecessary API route.
- Approved using uniquely named test data and deleting only the records created by the tests.

## Check

- [x] All tests for ticket 03 pass (3 of 3).
- [x] The full test suite passes (12 of 12).
- [x] `npm run build` passes.
- [x] `npm run lint` passes.
- [x] TypeScript check passes.
- [x] All three purchase tests were verified to fail with intentional errors in the implementation. The correct implementation was restored and the tests passed again.
- [x] The function was verified through integration tests. Ticket 03 has no user interface, so browser verification of purchase eligibility remains for ticket 09.
