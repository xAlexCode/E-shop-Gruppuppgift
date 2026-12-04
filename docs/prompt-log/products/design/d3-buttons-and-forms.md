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
4. "Two more design changes in D3, on the same branch d3-buttons-and-forms, before it is merged. No new ticket: put both in D3's text, criteria and log. Show the plan first. 1. Rounded corners: search fields, buttons and filter fields should have the same corner radius as the product cards, instead of straight corners. Read which radius ProductCard uses (6 px) and put it in the shared classes in globals.css (field, btn-primary, btn-secondary, btn-sold-out and search-box). Check that the arrow button inside search-box also looks right. The same radius should go on the collection cards 'Stora röda. Små priser.' and 'Goda viner. Glödande kvällar.' on the home page. Change 'straight corners' in D3 to 'the same corner radius as the product cards (6 px)'. 2. The text on the product cards: the line with country · type · vintage and the producer line under the name should have the same typeface and size, and the wine's name should be smaller than now. Suggest a size in the plan so that the name is still the clearest on the card. Only ProductCard.tsx changes. Check that long names like 'Bourgogne Pinot Noir' and '10 Year Old Tawny' look good on desktop and 360 px. No functions change. Run test, build and lint as usual, update D3's log and commit without pushing."
   - Answer/result: A plan: `rounded-md` (6 px) in the five shared classes, a 4 px radius for the button inside `search-box`, `rounded-md` on the collection cards, and on the card the name from `text-2xl` (24 px) to `text-xl` (20 px) and the producer from 16 px to `text-sm` (14 px), the same as the line above. It asked whether the heart box on the product page and the mobile "Filter" toggle, which don't use the shared classes, should get 6 px too.
5. "Yes, go. The heart box and the 'Filter' button should also have 6 px."
   - Answer/result: Built it, checked it in screenshots, and ran the tests, the build and lint.

6. "Yes, give the filter chips 6 px too."
   - Answer/result: The chips on `/viner` got `rounded-md`.

7. "The same goes for /varukorg and /kassa. In /kassa our own images should also be loaded, not the ones there now."
   - Answer/result: A plan for the cart's − and +, "Till kassan", the checkout's "Fortsätt som gäst" and "Logga in", and our bottle illustrations instead of the old photos in the checkout's summary. It asked whether the summary boxes should get 6 px, and whether − and + should be 32 or 48 px.
8. "OK, go. The summary boxes get 6 px. − and + keep 32 px. Write in the log why, and add the Orders changes to the list for Amanda."
   - Answer/result: Built it, checked both pages in screenshots with two wines in the cart, and ran the tests, the build and lint.

9. "Add hover effects in D3, on the same branch. Show the plan first. − and + in /varukorg: the same hover as btn-secondary, that is wine-red text and icon. Disabled buttons (for example − at 1) shouldn't react to hover. In the header: Favoriter, Mitt konto/Logga in and the cart: the text and the icon turn wine red on hover. The cart's number in the wine-red circle should still show. The same colour should apply on Tab focus, in addition to the focus ring. Use a soft transition (transition-colors), the same for all. Say in the plan which files change and whose they are (Header.tsx is everyone's, AccountMenu and CartCount may be Users' or Orders'). Add them to the list for the others in the log. No functions change. Run test, build and lint, and commit without pushing."
   - Answer/result: A plan: only `Header.tsx` (everyone's) and `CartContents.tsx` (Orders, Amanda) change. The account link is `AccountLink` inside `Header.tsx`, not `AccountMenu`, and `CartCount.tsx` already has its own white text on the circle, so it stays visible. It suggested `transition-colors` in `btn-primary` and `btn-secondary` too.
10. "OK, go. Yes, add transition-colors in btn-primary and btn-secondary too, so the transition is the same everywhere."
   - Answer/result: Built it, and checked the colours in headless Chrome by moving the mouse over each control: the header links and + turn wine red, − at 1 stays muted, and the cart's number stays white.
11. "Do the same effect in the header's Alla viner, Rött, Vitt, Rosé and so on."
   - Answer/result: The type menu got the same hover and focus colour, through a shared constant `hoverWine` in `Header.tsx`.

12. "Now do the same in the footer too."
   - Answer/result: The footer is dark (`bg-ink`), so wine red would only have about 1.4:1 contrast against it and the link would almost disappear on hover. The AI suggested a light wine-pink tone or an underline instead.
13. "Add an underline on hover."
   - Answer/result: The footer's five links got an underline on hover and Tab focus, 4 px below the text, through a constant `footerLink` in `Footer.tsx`. Checked in headless Chrome.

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
- Every shared class has the same 6 px corners as the product cards (`rounded-md`), and so do the collection cards on `/`, the heart box on the product page, the mobile "Filter" toggle and the filter chips on `/viner`. The button inside `search-box` has 4 px.
- On the product cards, the name is `text-xl` (20 px) instead of `text-2xl` (24 px), and the producer is `text-sm text-muted` (14 px), the same as the country · type · vintage line above it.
- `/varukorg`: − and + are white 32 px squares with the shadow and 6 px corners, "Till kassan" is `btn-primary`, and the "Sammanfattning" box has 6 px corners.
- `/kassa`: "Fortsätt som gäst" is `btn-primary` and "Logga in" `btn-secondary`. The "Din beställning" box has 6 px corners and shows our own bottle illustrations for each wine's type, like the cart, instead of the old photos.
- Hover and Tab focus: the header's Favoriter, Mitt konto/Logga in, the cart and the type menu (Alla viner, Rött, Vitt …) turn wine red, icons included. The cart's − and + turn wine red on hover unless they are disabled. `btn-primary`, `btn-secondary` and all of these use the same `transition-colors`. The footer's links (Alla viner, Rött, Vitt, Mitt konto, Din varukorg) get an underline on hover and Tab focus instead, since wine red doesn't show on the dark footer.
- Ticket D3 has the new direction and criteria, and the line about 28 is removed.

## Changes in others' files (to tell them)
- **Orders (Amanda), `components/AddToCartButton.tsx`:**
  - `style` is `btn-sold-out` at stock 0, otherwise `btn-primary` on the product page and `btn-secondary` on the cards.
  - The class list `cursor-pointer px-3 py-2 text-sm disabled:cursor-not-allowed ${style} ${stock === 0 ? "opacity-50" : ""}` became `${style} ${onProductPage ? "flex-1" : ""}`.
  - The quantity field `border border-line bg-cream px-3 py-2` became `field`.
  - `disabled`, `stock` and the number of bottles are unchanged.
- **Orders (Amanda), `components/CheckoutForm.tsx`:**
  - `inputClass` became `"field"`.
  - "Gå till betalning" became `btn-primary w-full disabled:opacity-60`.
  - The summary's images: `import Image from "next/image"` became `import BottleImage from "./BottleImage"`; in the type `Product`, `image_url: string` became `type: string`; the image box `relative h-20 w-12 shrink-0` with `<Image src={product.image_url} … />` became `relative aspect-[4/5] h-20 shrink-0` with `<BottleImage name={product.name} type={product.type} sizes="64px" showName={false} />`. `GET /api/products` already sends `type`, so the route is unchanged.
  - The "Din beställning" box `self-start bg-sand p-6` got `rounded-md`.
- **Orders (Amanda), `components/CartContents.tsx`:**
  - − and +: `h-8 w-8 border border-line disabled:text-muted` became `size-8 cursor-pointer rounded-md bg-white shadow-sm disabled:cursor-not-allowed disabled:text-muted`.
  - "Till kassan": `mt-5 block bg-wine px-4 py-3 text-center text-sm font-semibold text-cream` became `btn-primary mt-5 w-full`.
  - The "Sammanfattning" box `self-start bg-sand p-6` got `rounded-md`.
  - − and + also got `transition-colors enabled:hover:text-wine`: wine red on hover, but not when disabled (− at 1, + at 12).
  - `disabled`, `onClick` and the texts are unchanged.
- **Orders (Amanda), `app/kassa/page.tsx`:** "Fortsätt som gäst" `bg-wine px-5 py-3 font-semibold text-cream` became `btn-primary`, and "Logga in" `border border-line px-5 py-3` became `btn-secondary`.
- **Users, `components/LoginForm.tsx` and `components/RegisterForm.tsx`:** every input became `field`, and the button became `btn-primary`.
- **Users, `app/logga-in/page.tsx`:** the link "Ny här? Skapa ett konto" changed from `mt-4 block border border-wine py-3 text-center text-sm underline` to `btn-secondary mt-4 w-full`. The `href` and the text are unchanged.
- **Everyone, `components/Footer.tsx`:** a constant `footerLink` (`underline-offset-4 hover:underline focus-visible:underline`) on the five links. The texts and `href`s are unchanged.
- **Everyone, `components/Header.tsx`:** the search form's `flex items-center border-b border-line py-2` became `search-box`, with the same order and width classes. The search icon got `ml-2.5 shrink-0`. Two constants were added: `hoverWine` (`transition-colors hover:text-wine focus-visible:text-wine`) on the type menu's links, and `iconLink` (`flex items-center` plus `hoverWine`) on Favoriter, Mitt konto/Logga in and the cart, each with its own `gap-2` or `gap-1`. `CartCount.tsx` is unchanged: its number has its own white text, so it still shows when the link turns wine red.

## Problems and how we solved them
- The cart link has `gap-1` and the other icon links `gap-2`. With `gap-2` in the shared constant and `gap-1` added, the order in the CSS would decide which wins → the constant has no gap, and each link sets its own.
- The first hover check of − and + showed no change, because the second cart row was below the 400 px test window → measured again in a 900 px window, where it worked.
- The button inside `search-box` sits 6 px in from the box's 6 px corners. With the same 6 px it bulges a little against the box's corner; with 0 px it would look square in a round box. 4 px makes the two corners follow each other. It is set with `.search-box button`, which is more specific than `.btn-primary`, so it wins whatever order the classes come in. Compared in zoomed screenshots of the hero; the difference is small, and 4 px was kept.
- Every "Lägg i varukorg" is disabled until the cart has been read from `localStorage`. With a grey `:disabled` look, every buy button would have flashed grey on every page load → `:disabled` only changes the cursor, and a sold-out wine gets its own class.
- Two classes that both set the background can't be stacked safely, since the order of the utilities decides which wins → `AddToCartButton` swaps `btn-primary` or `btn-secondary` for `btn-sold-out`, instead of adding to it.
- "Same height" is hard to see by eye → measured in headless Chrome (through the DevTools protocol, no new package):
  - the product page row: quantity, "Lägg i varukorg" and the heart are all 48 px with the same bottom edge
  - the sort row on `/viner`: 48 px with the same bottom edge
  - the drop-down arrow: 16 px from the right edge, the same as the text's padding on the left
  - at 360 px, `/viner` and `/kassa` have no horizontal scroll
- Seven times, the first full test run after restarting the dev server had a test time out (usually the checkout, once also the order confirmation, once a home page test) at 5 s, while the pages and `/api/orders` compiled; it passed on the next run every time. The test is Orders' (ticket 24), so it is something to tell them.

## Our own decisions
- The cart's − and + keep 32 px instead of the 48 px of the other controls. They sit in one row with the small quantity number and the text link "Ta bort", under the wine's name; 48 px squares there would make each cart row much taller and make − and + bigger than the name they belong to. They get the family's look (white, shadow, 6 px corners) but not its height.
- The demo notice at the top of `/kassa` ("Det här är en demo…") is a box, not a control, and wasn't in the list, so it still has straight corners.
- The name on the cards is 20 px: smaller than before, but still the largest text on the card (the price is 18 px and the other lines 14 px) and the only one in bold. "Bourgogne Pinot Noir" and "10 Year Old Tawny" fit on one line on desktop and at 360 px, and "Gewurztraminer Macération" wraps neatly to two lines.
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
- [x] Checked by hand on mobile and desktop: everything in D3 looks right and works, including the 6 px corners, the card text, `/varukorg` and `/kassa` with our bottle images, and the hover effects in the header, the cart and the footer. Every control in the list looks like the hero's search field; the product page row and the sort row are equally high; hover and Tab focus on every control; Dom Pérignon's button looks clearly disabled, and the buy buttons don't flash grey on load; "Gå till betalning" looks disabled while sending; filtering, sorting, searching, buying, reviewing, ordering, logging in and creating an account work as before
