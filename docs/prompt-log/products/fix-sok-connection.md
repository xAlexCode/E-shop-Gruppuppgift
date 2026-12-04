# Fix: /sok warns about crypto.getRandomValues()

**Owner:** Products/Lottie   **Branch:** `fix-sok-connection`   **Date:** 2026-12-04

A warning from ticket 29, found in the dev log while building ticket 28.

## Prompts
Translated from Swedish.

1. (During ticket 28) "The warning on /sok: yes, but as a separate fix on its own branch fix-sok-connection after 28 is merged."
   - Answer/result: A plan: `await connection()` right before `search()` in `app/sok/page.tsx`, the same pattern as `Rating` and `Purchase` on `/viner/[slug]`. No new test, since the warning is only in the dev log.
2. "28 is merged. Make the fix for /sok according to the plan (part 2): the branch fix-sok-connection from main, await connection() before search(), break it once, test, build and lint, log, commit."
   - Answer/result: The fix, the check before and after in the dev log, and this log.

## The bug
The dev log showed `Route "/sok": Next.js encountered the unstable value crypto.getRandomValues() while prerendering`, once per visit to `/sok`, from `search()` in `lib/search.ts`. Algolia's client uses random values when it sends a request. With Cache Components, Next.js tries to prerender as much of the page as it can, and random values must not be part of a prerender. The page worked and responded `200`, but Next.js warned.

The fix: `await connection()` right before `search()`. It tells Next.js to wait for a real request, so the search always happens at request time.

## Why there is no new test
The page looked and responded the same before and after: the warning was only in the dev server's log, and a test with `fetch` only sees the response. The existing tests for `/sok` in `tests/search-page.test.ts` show that the page still works.

Checked in the dev log instead, by loading `/sok?q=grill`, `/sok` and `/sok?q=grill&page=2` and counting the warning:
- Before the fix: 3 warnings, one per page
- With the fix: 0
- Broken (without `connection()`): 1 warning for `/sok?q=grill`
- Restored: 0

## Check
- [x] `npm test` passes (117 tests in 26 files). The first run right after switching branch had 5 tests in `tests/wine-filters.test.ts` and `tests/order-confirmation.test.ts` time out at 5 s while the dev server compiled; none of them touch `/sok`, and they passed on the next run.
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Seen failing: without `connection()` the warning came back in the dev log; restored, it was gone.
