# D3: Consistent buttons and forms

**Owner:** Products/Lottie   **Branch:** `d3-buttons-and-forms`   **Date:** 2026-12-04

## Prompts
Translated from Swedish.

1. "Now we build D3 'Consistent buttons and forms' in docs/tickets/design.md. First update the ticket with the new direction below (replace the part about the border and 4–6 px corners, and remove the line about 28 being built first, since 28 is now done). Then build it. Show the plan first and wait for OK. Direction: all buttons, search fields, filters and form fields should be one family with the same style as the search field in the hero on /: white background, shadow-sm, no border, straight corners and the same inner padding. They only differ by role: Fields (the search fields in the header and the hero, the filters, the sorting, the number of bottles, the form fields): white, shadow, dark text. Primary button ('Lägg i varukorg' on the product page, 'Visa viner', the arrow in the search fields, 'Logga in', 'Skapa konto', 'Skicka omdöme', 'Gå till betalning'): wine red with light text. Secondary button ('Sortera', 'Lägg i varukorg' on the cards, the heart on the product page): white, shadow, dark text. Same height: controls on the same row should be exactly as high and line up at the bottom, for example 48 px. That applies to the number of bottles, 'Lägg i varukorg' and the heart on the product page, and the sorting and 'Sortera' on /viner. The heart on the product page becomes a square. The drop-downs get appearance-none and their own small arrow, with as much space on the right as the text has on the left. Do it as shared classes in globals.css (for example @utility field, btn-primary and btn-secondary), so each component only swaps its class list. No function, text, link, action or name changes. The logic from ticket 28 in AddToCartButton (stock, disabled and the number up to the stock) stays exactly. The disabled state should look clearly disabled. The heart on the product cards doesn't change. Others' files: list exactly what changes in each file Orders or Users owns, so I can tell them. Follow the test part of D3: no new test, but all existing ones must pass. Fill in the prompt log docs/prompt-log/products/design/d3-buttons-and-forms.md. Run test, build and lint as usual, and commit without pushing."
   - Answer/result: A plan with four shared classes (`field`, `btn-primary`, `btn-secondary`, `search-box` for the hero's composite search field), the exact class lists to swap in each file, grouped by owner, and the controls left out because they weren't in the list.
2. "Good plan, go with one change: the disabled look (light background, muted text) should only apply to sold-out wines, not while the cart hasn't loaded yet. Otherwise every buy button flashes grey on every page load. Let :disabled in the classes only give cursor-not-allowed, and keep a separate clear disabled style for stock === 0 in AddToCartButton, for example as now with a conditional class. 'Gå till betalning' while it sends may well look disabled. Update D3's criterion about the disabled state to match. Everything else in the plan is OK."
   - Answer/result: Built it with a fifth class, `btn-sold-out`, which `AddToCartButton` uses instead of the primary or secondary class at stock 0. "Gå till betalning" keeps its own `disabled:opacity-60`. Measured the result in headless Chrome. `npm test`: 117 of 117 passed; build and lint passed.

3. "Include both: the 'Filter' button on mobile gets the same white style with a shadow and no border (keep the typeface and the plus sign), and the link 'Ny här? Skapa ett konto' gets btn-secondary. Add that file to the list for Users in the log. Run test, build and lint again and commit."
   - Answer/result: The mobile "Filter" toggle swapped `border border-line` for `bg-white shadow-sm`, and the link got `btn-secondary mt-4 w-full`. Checked both in screenshots, then ran the tests, the build and lint again.

## What we built
- `app/globals.css` has five shared classes:
  - `field`: white, `shadow-sm`, no border, straight corners, 12/16 px padding, at least 48 px. A drop-down gets `appearance: none` and its own arrow, 16 px from the right edge, the same as the text's 16 px on the left.
  - `btn-primary`: wine red with light text, the same box, and a darker wine red on hover.
  - `btn-secondary`: white with the shadow and dark text; the text turns wine red on hover.
  - `btn-sold-out`: the same box, greyed out, without the shadow, with a not-allowed cursor.
  - `search-box`: the hero's white box with the input and the button inside, with the focus ring on the box.
- Every one has a 2 px wine-red focus ring for Tab. `:disabled` only gives a not-allowed cursor.
- The mobile "Filter" toggle on `/viner` is white with the shadow and no border, with its typeface and plus sign kept. The link "Ny här? Skapa ett konto" on `/logga-in` is `btn-secondary`.
- The header, the hero and `/sok` have the same search box. The filters, the sorting, the number of bottles and every form field are `field`. "Visa viner", the arrows, "Logga in", "Skapa konto", "Skicka omdöme", "Gå till betalning" and "Lägg i varukorg" on the product page are `btn-primary`. "Sortera" and "Lägg i varukorg" on the cards are `btn-secondary`. The heart on the product page sits in a white 48 px square.
- Ticket D3 has the new direction and criteria, and the line about 28 is removed.

## Changes in others' files (to tell them)
- **Orders, `components/AddToCartButton.tsx`:**
  - `style` is `btn-sold-out` at stock 0, otherwise `btn-primary` on the product page and `btn-secondary` on the cards.
  - The class list `cursor-pointer px-3 py-2 text-sm disabled:cursor-not-allowed ${style} ${stock === 0 ? "opacity-50" : ""}` became `${style} ${onProductPage ? "flex-1" : ""}`.
  - The quantity field `border border-line bg-cream px-3 py-2` became `field`.
  - `disabled`, `stock` and the number of bottles are unchanged.
- **Orders, `components/CheckoutForm.tsx`:**
  - `inputClass` became `"field"`.
  - "Gå till betalning" became `btn-primary w-full disabled:opacity-60`.
- **Users, `components/LoginForm.tsx` and `components/RegisterForm.tsx`:** every input became `field`, and the button became `btn-primary`.
- **Users, `app/logga-in/page.tsx`:** the link "Ny här? Skapa ett konto" changed from `mt-4 block border border-wine py-3 text-center text-sm underline` to `btn-secondary mt-4 w-full`. The `href` and the text are unchanged.
- **Everyone, `components/Header.tsx`:** the search form's `flex items-center border-b border-line py-2` became `search-box`, with the same order and width classes. The search icon got `ml-2.5 shrink-0`.

## Problems and how we solved them
- Every "Lägg i varukorg" is disabled until the cart has been read from `localStorage`. With a grey `:disabled` look, every buy button would have flashed grey on every page load → `:disabled` only changes the cursor, and a sold-out wine gets its own class.
- Two classes that both set the background can't be stacked safely, since the order of the utilities decides which wins → `AddToCartButton` swaps `btn-primary` or `btn-secondary` for `btn-sold-out`, instead of adding to it.
- "Same height" is hard to see by eye → measured in headless Chrome (through the DevTools protocol, no new package):
  - the product page row: quantity, "Lägg i varukorg" and the heart are all 48 px with the same bottom edge
  - the sort row on `/viner`: 48 px with the same bottom edge
  - the drop-down arrow: 16 px from the right edge, the same as the text's padding on the left
  - at 360 px, `/viner` and `/kassa` have no horizontal scroll
- Twice, the first full test run after restarting the dev server had the same checkout test time out at 5 s, on the first call to Stripe while `/api/orders` compiled; it passed on the next run both times. The test is Orders' (ticket 24), so it is something to tell them.

## Our own decisions
- A fifth class, `search-box`, for the hero's composite search field, so the header, the hero and `/sok` share it.
- The header gets no arrow: it has none today, and a new button would be a new control.
- Not changed, since they weren't in the list:
  - the age question's Ja/Nej
  - the cart's +/− buttons
  - "Logga ut" and "Skicka igen"
  - the checkbox in the checkout
- The quantity field at stock 0 is disabled but looks like a field; only the cart button is greyed out.

## Check
- [x] `npm test` passes (117 tests in 26 files), no new test as D3 says
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [ ] Checked by hand on mobile and desktop: every control in the list looks like the hero's search field; the product page row and the sort row are equally high; hover and Tab focus on every control; Dom Pérignon's button looks clearly disabled, and the buy buttons don't flash grey on load; "Gå till betalning" looks disabled while sending; filtering, sorting, searching, buying, reviewing, ordering, logging in and creating an account work as before
