# Fix: the price row on the cards, "Bara X kvar", the cart's row total and the collection bottles

**Owner:** Products/Lottie   **Branch:** `main` (no ticket)   **Date:** 2026-12-08

## Prompts
Translated from Swedish.

1. "Two changes on main, without a new ticket. Show the plan first." (1) On narrow product cards both the price ("2195 kr") and "Lägg i varukorg" break into two lines: the price never breaks and gets a thousands space that can't break the line, the same formatting everywhere prices are shown; the card's button gets less space at the sides and its text on one line, still 48 px high; if they still don't fit, the price goes on top and the button under it in full width; screenshots at the narrowest cards, with Dom Pérignon (2195 kr); every card in a row has its price row at the same height. (2) "Bara 1 flaska kvar" / "Bara 3 flaskor kvar" for 1–5 bottles, on the product page from the fresh stock Purchase already reads, and on the cards on a small wine-red line above the price row. Tests for Tignanello (stock 2) and a wine with 24.
   - Answer/result: A plan with `formatPrice` and `lowStockText` in a new `lib/format.ts`, a container query on the card's price row, a `className` prop on `AddToCartButton`, and the list of other roles' files.
2. "Yes, carry out the plan, including the changes in the others' files. I'll tell the group. One commit on main without a push."
   - Answer/result: Built it.
3. Two more changes on main. (1) In `components/CartContents.tsx` (Amanda's file, Lottie asked her): move the row total (price × quantity) from its own column at the top right down to the line with +/− and "Ta bort", at the far right, still on every row, since ticket 11 requires it. Screenshots at 360 px and desktop with one row of 1 bottle and one of 3. (2) In `app/page.tsx`: the bottles on the two collection cards sit too low; move them up so they are more centred in the card's height, still to the right of the text, not cut off, with the cards, text and links unchanged. Screenshots before and after on desktop and at 360 px. Show the plan first.
   - Answer/result: A plan for both.
4. "Yes, do both changes and commit in one commit on main without a push."
   - Answer/result: Built both.

## What we built
- `formatPrice(2195)` gives "2 195 kr", with a no-break space between the thousands (`toLocaleString("sv-SE")`). Every price uses it: the cards, the product page, favorites, the cart, checkout, the order confirmation, the order history and the receipt email. Prices under 1000 look as before, so no test needed changing.
- The card's price never breaks (`whitespace-nowrap`). Its button has 12 px at the sides instead of 24 px and its text on one line; the height is still 48 px. The product page's button is unchanged.
- The price row is a container query: from 13rem inside the card the price and the button sit side by side, below it the price is on top and the button under it in full width. The widest price and the button need 204 px (64 + 16 + 124, measured), so 13rem (208 px) is enough.
- `lowStockText(stock)` gives "Bara 1 flaska kvar" or "Bara N flaskor kvar" for 1–5 bottles, otherwise nothing. The product page shows it in wine red above the quantity selector, from the stock `Purchase` reads after `connection()`. The cards show it in small wine-red text above the price row.
- On `/varukorg` each row's total ("3 885 kr") is at the far right of the line with −, the quantity, + and "Ta bort" (`ml-auto whitespace-nowrap`). The column at the top right is gone.
- On `/` the bottles on the two collection cards are centred in the card's height (`top-1/2 -translate-y-1/2` instead of `top-6`), still at the right, the same size and tilt.

## Our own decisions
- The limit follows the card's width, not the price, so every card in a row gets the same layout and the price rows line up. With `flex-wrap`, a card with a four-digit price could wrap while its neighbour didn't.
- The bottom block keeps `mt-auto`, with the low-stock line inside it, so the price rows line up with or without the line.
- Only the space between the thousands is a no-break space; the one before "kr" is a normal space, so prices under 1000 are the same text as before.
- Files owned by others, changed only from `{x} kr` to `{formatPrice(x)}`: `components/FavoriteRow.tsx` (Users, 18), `components/CartContents.tsx` (Orders, 11), `components/CheckoutForm.tsx` (Orders, 13), `app/order/[uuid]/page.tsx` (Orders, 14), `app/konto/ordrar/page.tsx` (Orders, 15) and `lib/email.ts` (Orders). `components/AddToCartButton.tsx` (Orders, 11) got an optional `className` prop. Lottie tells the group.
- The row total keeps `font-medium` and the line's `text-sm`. The line already had `flex-wrap`, so if it ever got too narrow the total would move to a line of its own, still at the right, instead of anything breaking. At 360 px everything fits on one line.
- The bottle box is centred, with no extra offset: measured in `public/bottles/*.webp`, the bottle has the same empty space above and below it (5.8 % and 5.6 %), so centring the box centres the bottle. `translate` and `rotate` are separate CSS properties in Tailwind 4, so the tilt is unchanged.
- /favoriter shows rows, not product cards, so it only gets the new price format. It was not screenshotted: it needs the test account, whose password is only in `.env`, which Claude doesn't read. Checked by hand instead.

## Check
- [x] `npm test`: 121 passed, 6 failed: the same Stripe failures as before (no Stripe keys in the local `.env`)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Test seen failing once: with the limit at `stock > 1`, "Tignanello shows Bara 2 flaskor kvar on its page and its card" failed. Restored, all 5 tests in `tests/sold-out.test.ts` pass.
- [x] Measured in headless Chrome at 640, 1024 and 1280 px: every button is 48 px high and every card in a row has its price row at the same height. The cards are narrowest on `/` at 1024 px (192 px inside), where the price is on top and the button under it; everywhere else they sit side by side.
- [x] Screenshots: `/viner?pris=500-` at 1280 px ("2 195 kr" for Dom Pérignon next to its button, "Bara 2 flaskor kvar" on Tignanello), `/` at 1024 px, and `/viner/tignanello-2021`.
- [x] /favoriter checked by hand by Lottie, with two saved wines: the prices have a space between the thousands (Dom Pérignon "2 195 kr", shown as "Slutsåld"), and nothing breaks on desktop or at 360 px.

### The cart's row total and the collection bottles
- [x] `npm test`: 121 passed, 6 failed: the same Stripe failures. `tests/cart.test.ts` passes (5 of 5): it only sees the cart page's heading and counter, since the rows are built in the browser.
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Screenshots of `/varukorg` with 1 × Chianti Classico and 3 × Tignanello at 360 and 1280 px: "149 kr" and "3 885 kr" are on the same line as "Ta bort", at the far right, and nothing breaks.
- [x] Screenshots of the collection cards before and after at 1280 and 360 px: the bottles are centred in height and not cut off. At 1280 px there was about 35 px above the bottle and 10 px below it before, about 25 px on both sides after.
