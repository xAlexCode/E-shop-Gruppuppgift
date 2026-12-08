# Fix: /viner in pages of 12

**Owner:** Products/Lottie   **Branch:** `main` (no ticket)   **Date:** 2026-12-08

## Prompts
Translated from Swedish.

1. "/viner should show a limited number of wines per page, with the same Föregående, 'Sida X av Y' and Nästa as /sok. Show the plan first and wait for my OK." The wines come from the database (limit/offset and a count), not Algolia; "13 viner" still shows the total; page is in the URL with the filters and the sorting; a new filter, sorting or removed chip starts on page 1; page=99 and page=abc show "Sidan finns inte" as on /sok, read with Zod; the page links from /sok as a shared component; find the tests that expect a wine on /viner; new tests in `tests/wine-filters.test.ts`, seen failing once.
   - Answer/result: A plan with 12 per page, the shared component, four tests to fix (one of them Amanda's) and three new tests.
2. "I just ran git pull (ticket 31, README and Vercel). Check that the plan still holds against the latest files. If it does: yes, carry out the plan with 12 wines per page, including the one-line change in tests/cart.test.ts. I'll tell Amanda."
   - Answer/result: The pull only changed `README.md`, a prompt log and the image addresses in `db/setup.sql`, so the plan held. Built it.

## What we built
- `/viner` shows 12 wines per page, with "Föregående", "Sida X av Y" and "Nästa" under the cards. "Alla viner" (40) is 4 pages and "Rött" (13) is 2. The count ("13 viner") is every hit, not only the page's.
- `page` is in the URL after the filters: `/viner?typ=rott&sort=pris-desc&page=2`. Page 1 has no `page`. The filter form, the sort form and the chips have no `page`, so they always lead to page 1.
- `page=abc`, `page=0` or a page after the last one show "Sidan finns inte" and "Till första sidan", which keeps the filters. The count, the sorting and the chips stay above it.
- `components/Pagination.tsx` has `Pagination` and `PageNotFound`, moved from `/sok`, which now uses them too and looks the same.
- `lib/wine-filters.ts` has `PER_PAGE = 12` and `pageUrl(filters, page)`.

## Our own decisions
- 12 per page fills whole rows with 1, 2 or 3 columns.
- The conditions are one `sql` fragment, used by both the count and the page's query, so they can't differ.
- The page links only show when there is more than one page. "Sida 1 av 1" under three dessert wines says nothing. `/sok` still shows them as before.
- Tests that expected a wine on `/viner` now fetch it through a filter that puts it on page 1: `tests/sold-out.test.ts` (`?typ=mousserande` and `?typ=rott&land=italien`), `tests/wines.test.ts` (Barolo < Chianti Classico < Clásico Brut, all on page 1), and the price sorting in `tests/wine-filters.test.ts` (`?typ=rott&land=italien`).
- `tests/cart.test.ts` is Amanda's (Orders, O1). It fetched `/viner?q=…`, but `?q=` has been ignored on `/viner` since ticket 29, so it only passed because every wine was on one page. It now fetches `/viner?land=sverige`, where only test wines are. Lottie tells Amanda.
- The new tests don't expect exactly 13 red wines: other test files add red test wines while they run, so they hold for 13–24 (always two pages). One run saw 15.
- Ticket 04 still says "all 40 wines"; it describes what was built then.

## Check
- [x] `npm test`: 118 passed, 7 failed: the 6 Stripe failures (no Stripe keys in the local `.env`) and a timeout in `home-page.test.ts`, which passed on its own (10 of 10).
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Test seen failing once: with `offset ${page * PER_PAGE}`, page 1 of the red wines showed the wrong wines, and "page 1 of ?typ=rott shows 12 wines" (`expected 3 to be 12`) and "page 2 keeps the filters" failed. Restored, all 11 tests in the file pass.
- [x] Screenshots at 1280 px of `/viner?typ=rott`, `&page=2` and `&page=99`: 12 cards and Nästa, one card and Föregående, and "Sidan finns inte" with the filters still shown.
