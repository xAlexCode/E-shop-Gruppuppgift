# 29: Search page with pages

**Owner:** Products/Lottie   **Branch:** `29-search-page`   **Date:** 2026-12-04

## Prompts
Translated from Swedish.

1. "We're building ticket 29 'Search page with pages' in docs/tickets/products.md. Read the ticket, P7 and P4 in docs/PRD.md, /sok in the page table, lib/search.ts (search() is built in ticket 23), app/viner/page.tsx, components/Header.tsx, the hero and the collection cards in app/page.tsx, and how ProductCard and getFavoriteIds() are used. /sok reads q and page with Zod (as in the PRD), calls search(), and fetches the wines from the database in Algolia's order, so the price and stock always come from the database. Show them as ProductCard, 6 per page. Föregående, Nästa and 'Sida X av Y' should be plain links that keep q. The search field is filled in with q, and a new search starts on page 1. All error cases and texts exactly as in the ticket: no hits, a search term over 100 characters, Algolia not answering (200 with a message), page=99 or page=abc. The search field in the header and in the hero, and the collection card 'Goda viner. Glödande kvällar.', should lead to /sok. /viner loses ?q= but keeps filters and sorting. Header.tsx is everyone's file. List exactly what changes there in the plan. Existing tests that assume the search goes to /viner (ticket 08's rioja test and D7's hero test) should be updated to /sok, not removed. List them in the plan. Tests for /sok: how do you test hits and pages when Algolia is a real service, and how do you test the error when Algolia doesn't answer? Explain in the plan what is tested automatically and what is checked by hand. Show the plan and wait for my OK."
   - Answer/result: Before planning, the AI ran a few read-only searches through `search()`: "grill" gives 7 hits on 2 pages, no search term 7 pages, and page 99 nothing. A plan with the new page, one line in `Header.tsx` (`action="/viner"` → `action="/sok"`), the hero and grill card in `app/page.tsx`, `q` removed from `/viner` (`lib/wine-filters.ts`, `app/viner/page.tsx`, `components/WineFilters.tsx`), three updated tests in `tests/home-page.test.ts` and two in `tests/wine-filters.test.ts`, and a new test file against the real Algolia, which only searches. Algolia not answering is checked by hand. It pointed out that Orders' `tests/cart.test.ts` uses `/viner?q=` but still passes, since `/viner` shows every wine.
2. "OK, go. Change Header.tsx only as you described, and I'll tell the group and Orders about cart.test.ts. Write in the log that tests 2–4 depend on the data in Algolia (40 wines, 7 hits for 'grill') and that npm run sync:search must have been run."
   - Answer/result: Built everything. Removing the check for a page after the last one made the `page=99` test fail; the code was restored. `npm test`: 109 tests in 25 files passed; build and lint passed.

## What we built
- `/sok` reads `q` (at most 100 characters) and `page` (a whole number from 1) with Zod, asks `search()` for the ids, and shows the wines from the database as cards in Algolia's order, 6 per page.
- Föregående, "Sida X av Y" and Nästa are plain links that keep `q`. Föregående isn't shown on the first page, and Nästa isn't shown on the last.
- The search field on `/sok` is filled in with `q` and has no page field, so a new search starts on page 1.
- The messages: `Inga viner matchar "…"`, "Sökordet är för långt", "Sökningen fungerar inte just nu." (still `200`), all with a link to `/viner`, and "Sidan finns inte" with "Till första sidan".
- The search field in the header and the hero, and the card "Goda viner. Glödande kvällar.", lead to `/sok`. `/viner` ignores `?q=` and keeps its filters and sorting.

## Problems and how we solved them
- React puts `<!-- -->` between text parts in the HTML, so "Sida {page} av {totalPages}" became "Sida <!-- -->1<!-- --> av …" → the text is written as one template string.
- Algolia's pages start at 0 and the URL's at 1 → `search()` (ticket 23) already converts, so `/sok` only uses pages from 1.
- A page after the last one doesn't make Algolia fail, it only gives no hits → the page compares `page` with `totalPages` itself.

## Our own decisions
- The search field on `/sok` is shown in every case, even with an error, so the visitor can search again.
- Page 1 has no `page` in the URL: Föregående from page 2 leads to `/sok?q=grill`.
- A wine that is in Algolia but no longer in the database is skipped instead of breaking the page.
- The stock comes with the cards in ticket 28, since `ProductCard` doesn't take `stock` yet. The price already comes from the database.
- The test of `?q=antinori` on `/viner` became a test that `/viner` ignores `?q=` and keeps the filters, and the "no hits" test uses `?land=test-finns-inte` instead of `?q=`.
- Orders' `tests/cart.test.ts` still uses `/viner?q=…`. It passes, since `/viner` shows every wine; Orders has been told.

## Tests and Algolia
The tests for `/sok` use the real Algolia and only search, so they never send anything to it. Tests 2–4 (grill page 1, grill page 2, all wines) depend on the data in Algolia: 40 wines, and 7 hits for "grill". `npm run sync:search` must have been run first. If the shop's wines change, the numbers in the tests have to change too.

## Check
- [x] `npm test` passes (109 tests in 25 files, 7 of them in tests/search-page.test.ts)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand: the search in the header and the hero leads to `/sok`, the grill card to `/sok?q=grill`; Nästa and Föregående work and "grill" stays in the search field on page 2; the prices match `/viner`; the filters on `/viner` work; with a wrong `ALGOLIA_APP_ID`, `/sok` shows "Sökningen fungerar inte just nu." with status `200`.
- [x] Test seen failing: without the check for a page after the last one, the `page=99` test failed. The code was restored.
