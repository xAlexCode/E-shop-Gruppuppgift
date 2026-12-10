# Fix: the cart stops at the stock

**Owner:** Products/Lottie   **Branch:** `main` (no ticket)   **Date:** 2026-12-10

## Prompts
Translated from Swedish.

1. "The cart lets the customer choose more bottles than there are in stock. For example Tignanello has 2 left, but on /varukorg + goes up to 12. The server already stops the purchase with 409 from checkStock, but the customer shouldn't be able to choose more than the stock. Show the plan first and wait for my OK. Amanda (Orders) owns the files and has said OK. List exactly what changes in each file, so I can tell her." Suggested: `stock` in `GET /api/products` (and in the PRD's API table), `+` in `CartContents.tsx` disabled when the quantity equals the stock (and still at most 12), "Bara X kvar" by the row if the stock has fallen below the quantity, and a test in Lottie's own test file, not in Amanda's `tests/cart.test.ts`, that `GET /api/products` returns `stock`.
   - Answer/result: A plan per file, and two findings: Amanda's test in `tests/cart.test.ts` compares the whole answer with `toEqual`, so it would fail with the new field; and the cards' "Lägg i varukorg" adds one bottle at a time up to 12, without looking at the stock.
2. "The plan is OK, with one change in the test: don't read Tignanello's real stock, since it changes when someone buys the wine. Instead create your own test wine (slug test-cart-stock, stock 3) in the test, call GET /api/products?ids=<its id>, expect 200 and stock: 3, and remove the wine in afterAll, like the other tests. Yes, you may change the two lines in Amanda's tests/cart.test.ts (the type and returning), nothing else in her file. Add to the log a list of exactly what changed in Amanda's files (route.ts, CartContents.tsx and cart.test.ts), so I can tell her. We leave the button on the cards as it is, but write it under "Out of scope" in the log."
   - Answer/result: Built it, saw the new test fail once, ran the tests, the build and lint, and wrote this log.

## What we built
- `GET /api/products?ids=…` also returns each wine's `stock`.
- On `/varukorg`, `+` is disabled when the quantity has reached the stock, and still at 12.
- If the stock has fallen below the quantity in the cart, the row shows "Bara 2 flaskor kvar" (or "Bara 1 flaska kvar", or "Slutsåld" at 0) in wine red under the price. The customer lowers the quantity with `−`; the cart doesn't change it by itself.
- The PRD's API table lists `stock` in the answer of `GET /api/products`.

## Changed in Amanda's files (Orders)
- `app/api/products/route.ts`: one line. The select is now `select id, name, price, vintage, image_url, slug, type, stock`. The 400 cases are unchanged.
- `components/CartContents.tsx`:
  - `stockLeftText` is imported from `@/lib/format`, next to `formatPrice`.
  - `stock: number` in the type `Product`.
  - `+` has `disabled={quantity >= Math.min(product.stock, 12)}` instead of `disabled={quantity === 12}`.
  - A new line under the row's vintage and price: `{quantity > product.stock && <p className="text-sm text-wine">{stockLeftText(product.stock)}</p>}`, with a comment.
  - `−`, "Ta bort", the row total and the summary are unchanged.
- `tests/cart.test.ts`: two lines. `stock: number;` in the type of `products`, and `stock` at the end of `returning id, name, slug, price, vintage, image_url, type, stock`, so the test's own wines are compared with the stock included. Nothing else in the file changed.

## Our own decisions
- `>=` instead of `===` on `+`, so it is disabled also when the quantity is already above the stock.
- A new `stockLeftText(stock)` in `lib/format.ts` (Lottie's file) gives the text for any stock. `lowStockText` only answers for 1–5, but in the cart the stock can be 8 with 10 in the cart. `lowStockText` now calls `stockLeftText`, so the cards and the product page show the same texts as before.
- The text is wine red (`text-wine`), not the accent: outside a wine's page the accent is anthracite, and the text should stand out like the error messages.
- The test is in `tests/sold-out.test.ts` (P8, Lottie's), in a `describe` of its own. It creates its own wine (`test-cart-stock`, stock 3) and producer, and removes both in `afterAll`, since a real wine's stock changes when someone buys it. It sits before the last `describe`, whose `afterAll` closes the database connection.

## Out of scope
- "Lägg i varukorg" on the cards adds one bottle at a time, up to 12, without looking at the stock. A customer can still get 3 Tignanello into the cart from the cards, and then sees "Bara 2 flaskor kvar" on `/varukorg` and can't press `+`. Left as it is.

## Check
- [x] `npm test`: 129 passed, 4 failed with `--testTimeout=20000`. The 4 are in `stripe-webhook.test.ts` (no Stripe keys in the local `.env`). With the normal 5 s limit, 3–19 other tests timed out on different runs, while the computer had a load average of about 100–140 from other programs; each of them passed in the run with the longer limit.
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand by Lottie: with 3 Tignanello added from the cards, `/varukorg` shows "Bara 2 flaskor kvar" and `+` is disabled; after `−` the quantity is 2, the text is gone and `+` is still disabled; Chianti Classico goes up to 12 and no higher. On `/kassa` with 3 Tignanello the form shows "Det finns bara 2 kvar av Tignanello" and doesn't go on to Stripe.
- [x] Test seen failing once: with `stock` removed from the select in `app/api/products/route.ts`, "GET /api/products returns the wine's stock" failed with `expected undefined to be 3`. Restored, it passed.
