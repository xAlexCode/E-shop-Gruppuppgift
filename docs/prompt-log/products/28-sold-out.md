# 28: Sold out on cards and the product page

**Owner:** Products/Lottie   **Branch:** `28-sold-out`   **Date:** 2026-12-04

## Prompts
Translated from Swedish.

1. "We're building ticket 28 'Sold out on cards and the product page' in docs/tickets/products.md. Read the ticket, P8 in docs/PRD.md, components/ProductCard.tsx, components/AddToCartButton.tsx (Amanda's, where ProductPurchase also is), app/viner/[slug]/page.tsx, and every page that fetches ProductCardWine (/, /viner, /sok, /favoriter). First change the line in ticket 28 that says D3 should be merged first to: 'D3 is optional and paused: 28 is built first, and D3 adapts to it.' Add the same decision as a line under D3 in docs/tickets/design.md. Add stock to ProductCardWine and to every SQL query that fills it, so every card gets the stock from the database. Show 'Slutsåld' on the card and on the product page when the stock is 0. The button 'Lägg i varukorg' should then be disabled, look disabled and not change the cart. In AddToCartButton.tsx (Amanda's file): only add the stock prop and the disabled state, as the ticket says. Don't change anything else in her code, and list exactly what changes in the plan. On the product page the number of bottles should go up to the smaller of the stock and 12. The tests should use their own test-… wines (for example stock 0 and stock 2) and remove them in afterAll, or read the shop's wines without changing them (Dom Pérignon has 0 and Tignanello has 2). One test per criterion. Explain in the plan how you test that the disabled button doesn't change the cart, or if it can only be checked by hand. Show the plan and wait for my OK."
   - Answer/result: A plan listing the seven changes in `AddToCartButton.tsx`: the `stock` prop, `disabled` also at stock 0, `opacity-50` only when sold out, and in `ProductPurchase` the `stock` prop, at most min(stock, 12) bottles, a disabled field at stock 0, and `stock` passed on. Three tests read Dom Pérignon and Tignanello; the cart criterion only by hand, since the cart is in `localStorage` and the tests run no JavaScript. It pointed out that every button is disabled in the server's HTML before the cart has loaded, so `disabled` in a test doesn't tell sold out apart. Two questions about others' files: `tests/cart.test.ts` (Orders), whose test wines would get stock 0, and "Slutsåld" in `components/FavoriteRow.tsx` (Users).
2. "OK, yes to both, I'll tell Orders and Users."
   - Answer/result: While building, the AI found that `getWine()` on the product page has `"use cache"`, so a stock read there could be stale after a purchase. The stock is read in its own `Purchase` component instead, with `connection()` in `<Suspense>`, like `Rating`.
3. "Also search all other test files that create test-… wines (for example the checkout, favorites and reviews) and give them stock 24 where the test assumes the wine can be bought. List which files you change. 2: Yes, add 'Slutsåld' in FavoriteRow.tsx as you suggested. I'll tell Orders and Users."
   - Answer/result: Only `tests/cart.test.ts` needed stock 24. `checkout.test.ts` already sets its stock, and the other files put orders straight into the database or only read pages. Removing "Slutsåld" from the card made the sold-out test fail; the code was restored.

## What we built
- `stock` in `ProductCardWine` and in the queries on `/`, `/viner`, `/sok` and `/favoriter`.
- A wine with stock 0 shows a "Slutsåld" label on its card (opposite the heart), "Slutsåld" on `/viner/[slug]` and on its row on `/favoriter`, and its "Lägg i varukorg" is disabled and faded.
- The quantity field on the product page goes up to the smaller of the stock and 12.
- The D3 decision in `docs/tickets/products.md` and `docs/tickets/design.md`: D3 is optional and paused, and adapts to 28.

## Problems and how we solved them
- `getWine()` is cached, so the stock would not be fresh there → the stock is read on every request in `Purchase`, in `<Suspense>`.
- In the first full test run, many tests timed out at 5 s because the dev server was compiling for the first time. The product page test removed its wine while the page was still loading, and `Purchase` crashed on the missing row → a missing wine is treated as stock 0. On the second run, no test timed out.
- The 2 failures in `tests/checkout.test.ts` (`503`) were a missing or wrong `STRIPE_SECRET_KEY` in `.env`. With the key in place, they pass.
- `tests/cart.test.ts` created wines without stock, so they became sold out and their quantity field had only 1 → stock 24 on them.

## Our own decisions
- The tests read the shop's own Dom Pérignon (0) and Tignanello (2) instead of creating wines.
- The faded look (`opacity-50`) is only for sold-out wines, so the button's loading state, which D3 will style, looks as before.
- At stock 0 the quantity field keeps the option 1 but is disabled, instead of being empty.
- The `/sok` warning about `crypto.getRandomValues()` in the dev log comes from ticket 29 and was left for its own fix.

## Check
- [x] `npm test` passes (115 tests in 26 files, 3 of them in tests/sold-out.test.ts). On the run right after restarting the dev server, the first sold-out test timed out at 5 s while the pages compiled; it passed on the next runs (about 2 s).
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [ ] Checked by hand: Dom Pérignon on `/viner`, `/`, `/sok`, `/favoriter` and its page shows "Slutsåld", the button is faded and clicking it doesn't change the cart count; Tignanello's quantity field goes to 2 and it can be put in the cart
- [x] Test seen failing: without the "Slutsåld" label on the card, the sold-out test failed. The code was restored.
