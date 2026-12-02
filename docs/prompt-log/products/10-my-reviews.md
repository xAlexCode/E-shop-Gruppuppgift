# 10: My reviews

**Owner:** Products/Lottie   **Branch:** `10-my-reviews`   **Date:** 2026-12-02

## Prompts
Translated from Swedish.

1. "We're building ticket 10 in docs/tickets/products.md. Read the ticket, AGENTS.md, docs/PRD.md (P6 and the test table) and docs/ER.md. Good to know: Amanda has built an almost identical page in app/konto/ordrar/page.tsx (ticket 15). Follow the same layout: breadcrumbs, heading, AccountMenu from components/AccountMenu.tsx (Alexandra's, don't change it), and a part inside <Suspense> that calls getUser() and sends logged-out visitors to /logga-in with redirect. The reviews are created with POST /api/reviews from my ticket 09. Look at tests/reviews.test.ts for how a test account, a test order and a review are created and cleaned up, and do the same. Make a plan: which files you create, what runs on the server and what in the browser, the SQL query and which tests you write. Don't write any code yet."
   - Answer/result: A plan with two new files: `app/konto/recensioner/page.tsx` and `tests/my-reviews.test.ts`. Everything runs on the server, no `"use client"`. The query joins `reviews` with `products` on the logged-in customer's id, newest first. The logged-out test checks for a `<meta http-equiv="refresh">` to /logga-in instead of a 307, since the page streams, the same check as A's account test. The AI asked three questions: the date format, the empty state and whether to test the order with two reviews.
2. "Go ahead. 1. '2 december 2026' with timeZone: 'Europe/Stockholm'. 2. Yes, the same box as the orders page with 'Se alla viner'. 3. Yes, test the order with two reviews. One addition: don't copy the stars from the product page. Move them to components/Stars.tsx and use it on both /viner/[slug] and /konto/recensioner. Both files are mine. Run the tests for the product page and the reviews again afterwards, so nothing broke there."
   - Answer/result: Built the page, three tests and `components/Stars.tsx`, and replaced the copies of the stars on the product page with it. `npm test`: 71 tests in 18 files passed, build and lint passed. It asked whether the review dates on the product page should also get `timeZone: "Europe/Stockholm"`.
3. "Add timeZone on the product page too."
   - Answer/result: Added one line in `app/viner/[slug]/page.tsx`. The product page and review tests (12 of 12), build and lint passed. There is no test for the date, since the difference only shows for reviews written between midnight and 1–2 a.m. Swedish time.

## What we built
- `/konto/recensioner` shows the logged-in customer's reviews, newest first: the wine's name as a link to `/viner/[slug]`, the rating as stars, the date ("2 december 2026") and the text if there is one.
- Without reviews the page shows "Du har inte recenserat något vin än" and a button "Se alla viner" to `/viner`.
- A logged-out visitor is sent to `/logga-in`.
- The page uses the account menu and the same layout as `/konto/ordrar`, so the account pages look alike.
- `components/Stars.tsx`: one component for the stars, used on the product page and on My reviews. It has `role="img"` and `aria-label="4 av 5"`, so a screen reader says the rating instead of reading five stars.

## Problems and how we solved them
- The page streams (`<Suspense>`), so when `redirect` runs, Next.js has already started the response with 200 and sends the redirect as a `<meta http-equiv="refresh">` instead of a 307 → the test checks for the meta tag, the same as A's account test. It is the same kind of problem as the 404 in ticket 07.
- Without a time zone, a review written just after midnight could show yesterday's date, since the server may run in UTC → `timeZone: "Europe/Stockholm"` on both pages.

## Our own decisions
- The page copies the layout of O's `/konto/ordrar`, so the account pages look and work the same way.
- The stars became their own component instead of another copy: one place to change them, and the same look and screen reader text everywhere.
- The date is written as on the product page ("2 december 2026") with Swedish time on both pages.
- The test posts the reviews through `POST /api/reviews` instead of writing them straight into the database, so it also goes through ticket 09.
- Two reviews in the test, since "newest first" is a criterion and can't be tested with one.

## Check
- [x] `npm test` passes (71 tests in 18 files, 3 of them in tests/my-reviews.test.ts)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: logged out → /logga-in; a new account without reviews → the empty state; my account with a review → the review with a link that opens the wine; the stars still look right on the product page
- [x] Test seen failing three times, one break at a time: no redirect → the logged-out test failed; oldest first (`order by … asc`) → the "newest first" test failed; no empty state → the empty-state test failed. The code was restored each time.