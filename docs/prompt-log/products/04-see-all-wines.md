# 04: See all wines

**Owner:** Products/Lottie   **Branch:** `04-see-all-wines`   **Date:** 2026-11-30

## Prompts
Translated from Swedish where needed.

1. "We're building ticket 04 in docs/tickets/products.md. Read the ticket, AGENTS.md, docs/PRD.md (especially the Touchpoints table, since ProductCard is used by Orders and Users later), docs/ER.md and the mockup docs/design/Redwinepage.jpg. Make a plan: which files you'll create, what runs on the server and what in the browser, and which integration test you'll write. Don't write any code yet."
   - Answer/result: The AI read the ticket, the PRD, the ER diagram, the mockup and the Next.js guides on caching and images, and made a plan: `app/viner/page.tsx`, `components/ProductCard.tsx` and `tests/wines.test.ts`, all on the server. It asked two questions: how A and O add their buttons to the card, and whether the top of the page should follow the mockup.
2. Answers: "Follow the PRD touchpoint: A and O add their buttons to ProductCard in their own tickets. Build the card so that the link doesn't wrap the area next to the price, so that a button can be added there later without ending up inside the link." and "Yes, as the mockup."
   - Answer/result: The AI updated the plan, and we approved it.

## What we built
- `/viner` shows all 40 wines as cards, sorted by name A–Ö, under the breadcrumb Hem / Alla viner, "Hitta din nästa favorit", the heading "Alla viner" and the intro text from the mockup
- The touchpoint `ProductCard`: image, "country · type · vintage" (or "Utan årgång"), name, producer and price ("149 kr")
- A click on the image or the name opens `/viner/[slug]` (404 until ticket 07)
- The grid has 1 column on mobile, 2 on a tablet, 3 on a laptop and 4 on a wide screen
- Four integration tests in `tests/wines.test.ts`

## Problems and how we solved them
- The local branch `04-see-all-wines` was based on the old English version with `/wines` → It was deleted and created again from the new `main`.
- Next warned in dev that the image with `fill` had a parent with `position: static`, since the `<Link>` sat between the positioned div and the image → gave the link `absolute inset-0` (branch fix-dev-warnings), so it fills the image area. A's heart stays outside the link and can still be clicked.
- Next suggested `loading="eager"` for the first card's image, since it is the largest thing on screen (LCP) → an optional prop `eager` on ProductCard (default false, so no one else's code changes), set on the first three cards on /viner. The product page's main image had `priority`, which is deprecated in this Next version, so it was swapped for `loading="eager"`. Not on the home page, since the cards there are below the fold.

## Our own decisions
- The wine list sits in `<Suspense>` without `"use cache"`, since the project has Cache Components on. The list is always fresh, and ticket 06 can read the filters in the URL in the same place.
- Only the image and the name/producer are links. The price row is outside the links, so that O's "Lägg i varukorg" (ticket 11) fits next to the price, and the image box is `relative` for A's heart (ticket 17).
- Ratings and "Vår favorit" from the mockup are left out, since the PRD puts them under Out of scope. The filters, sorting and number of hits come in 06.

## Check
- [x] `npm test` passes for this ticket (4 of 4). The whole suite is 8 of 9: the existing login test gets `401`, because the test account's details in `.env` don't match Supabase
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: opened /viner, saw about 40 cards sorted A–Ö, "Utan årgång" on the wines without a vintage, a click on a card opens /viner/<slug>, and a narrow window gives one column
- [x] Test seen failing once: without the page, all four tests failed with 404. With `?? "Utan årgång"` removed, the vintage test went red, and with `order by p.price`, the sorting test went red
