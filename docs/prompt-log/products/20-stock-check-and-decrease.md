# 20: Stock check and decrease

**Owner:** Products/Lottie   **Branch:** `20-stock-check-and-decrease`   **Date:** 2026-12-04

## Prompts
Translated from Swedish.

1. "We're building ticket 20 'Stock check and decrease' in docs/tickets/products.md. Read the ticket, P8 in docs/PRD.md, lib/stock.ts (the empty functions from ticket 19), the tables products and order_items in db/setup.sql, and how lib/payments.ts plans to call decreaseStock. Build checkStock and decreaseStock in lib/stock.ts and keep their names and types exactly, since Orders already calls them. Remove the eslint-disable line at the top. decreaseStock should only use transaction, not sql, so it becomes part of Orders' transaction. The stock may never go below 0 (the table has a check). If a wine had fewer bottles than the order, set it to 0 and log it with console.error. Test in tests/stock.test.ts by calling the functions directly, since there is no route. Create your own test-… wines (stock 5 and stock 1) and a test-… order with order_items, and remove them in afterAll. Never touch the shop's wines. One test per criterion in the ticket. For decreaseStock, run it in sql.begin(...) as Orders will. Break the code once and see the test fail. Show the plan first and wait for my OK. Then run npm test with the dev server on, stop it, run npm run build and npm run lint, restart with rm -rf .next && npm run dev, fill in the prompt log and commit, but don't push."
   - Answer/result: A plan with three files: `lib/stock.ts`, `tests/stock.test.ts` and this log. `checkStock` reads all the cart's wines in one query and goes through the cart in its own order. `decreaseStock` reads the order's rows with a join through `transaction` and lowers each wine with `greatest(stock - quantity, 0)`. Four tests, the two `checkStock` tests first so they read the stock before `decreaseStock` changes it.
2. "OK." (plan approved)
   - Answer/result: Built both functions and the tests. Broke the code by removing `greatest(…, 0)`: the oversale test failed with `products_stock_check`. Restored the code. `npm test`: 88 tests in 20 files passed; build and lint passed.

## What we built
- `checkStock(items)` returns `null` when there are enough bottles of every wine, otherwise `{ name, stock }` for the first wine in the cart that doesn't have enough. `POST /api/orders` uses it for its `409` in ticket 24.
- `decreaseStock(transaction, orderId)` lowers each wine on the order by its quantity, never below 0, logs an oversale with `console.error`, and returns the order's product ids. It runs inside the webhook's transaction in ticket 26.
- `tests/stock.test.ts`: four tests, one per criterion, with two test wines (stock 5 and 1) and two test orders, all removed in `afterAll`.

## Problems and how we solved them
- Without `greatest(…, 0)`, an oversale makes the database refuse the update (`products_stock_check`), and the whole transaction, with the order's payment, would roll back. `greatest` stops at 0 instead, and the oversale is logged.
- The tests share the test wines, so the order of the tests matters: the `checkStock` tests run before `decreaseStock` changes the stock.

## Our own decisions
- `decreaseStock` only uses `transaction`, so if Orders' transaction fails, the stock goes back too.
- A wine id that isn't in the database is skipped in `checkStock`, since Orders already answers `400` for unknown ids (O1). An empty cart returns `null` straight away, because `in ()` isn't valid SQL.
- Two test orders, one per wine, so each `decreaseStock` test is about one wine.

## Check
- [x] `npm test` passes (88 tests in 20 files, 4 of them in tests/stock.test.ts)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [ ] Checked by hand: there's no page or route, so run `npx vitest run tests/stock.test.ts` and confirm in Supabase's Table Editor that no `test-stock-…` rows are left and the shop's stock is unchanged
- [x] Test seen failing: without `greatest(…, 0)` the oversale test failed with `products_stock_check`. The code was restored.
