# 27: Only paid orders count for reviews

**Owner:** Orders
**Branch:** ticket-27-paid-orders
**Date:** 2026-12-07

## Prompts

1. Asked Codex to review the project documentation and existing code and provide an implementation plan for ticket 27.
   - **Answer/result:** Codex proposed adding a paid status condition to hasPurchased() and updating the relevant tests.

2. Approved the implementation plan, including the necessary changes to the existing review test fixtures.
   - **Answer/result:** Two tests failed before implementation and all five order tests passed afterward.

3. Asked Codex to investigate the failing stage 2 seed-stock test.
   - **Answer/result:** The test expected unchanged initial stock quantities, which no longer matched the database after a manual Stripe purchase.

4. Approved removing the exact seed-stock test while preserving the remaining checks.
   - **Answer/result:** All 122 tests across 27 files passed.

5. Asked Codex to prepare temporary test data for the remaining manual browser checks.
   - **Answer/result:** Pending, cancelled and paid guest orders were tested manually. None allowed the customer to review the wine.

6. Asked Codex to remove the temporary test data after manual verification.

## What we built

- Updated hasPurchased() to count only paid account orders.
- Preserved the existing customer ownership check.
- Added tests for paid, pending, cancelled and guest orders.
- Updated existing review test fixtures to use paid orders.

## Problems and how we solved them

- Existing review test fixtures relied on the default pending status. Updated the relevant fixtures to explicitly use paid orders.
- The seed-stock test failed after a manual Stripe purchase. Removed the exact initial stock test while keeping the remaining schema and negative-stock checks. Informed the group about the change.
- Codex encountered environment-related build errors. Ran the standard build manually, which passed successfully.

## Our own decisions

- Kept the implementation limited to the existing hasPurchased() function.
- Left the review form and review API unchanged.
- Used temporary test data for manual verification of the remaining order statuses.
- Preserved existing shop records and stock quantities.

## Check

- [x] Test seen failing once
- [x] Integration tests pass
- [x] Build passes
- [x] Lint passes
- [x] All manual acceptance criteria verified
