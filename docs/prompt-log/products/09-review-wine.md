# 09: Review a wine

**Owner:** Products/Lottie   **Branch:** `09-review-a-wine`   **Date:** 2026-12-02

## Prompts
Translated from Swedish.

1. "We're building ticket 09 in docs/tickets/products.md. Read the ticket, AGENTS.md, docs/PRD.md (especially the API table for POST /api/reviews, the touchpoint hasPurchased and the test table for P5), docs/ER.md and the mockup docs/design/Specificwinepage.jpg. Good to know: hasPurchased() is in lib/orders.ts (Amanda's, don't change it), getUser() in lib/auth.ts (Alexandra's). The table reviews has unique (user_id, product_id). The product page app/viner/[slug]/page.tsx is mine, and the rating is already read without cache inside <Suspense>. Look at how Amanda's and Alexandra's Route Handlers in app/api/ and their tests create test orders and log in with the test account, and do the same. Make a plan: which files you create and change, what runs on the server and what in the browser, how POST /api/reviews answers 201, 400, 401, 403 and 409, and which tests you write. Don't write any code yet."
   - Answer/result: A plan with four files: `app/api/reviews/route.ts` (new), `components/ReviewForm.tsx` (new, `"use client"`), `app/viner/[slug]/page.tsx` (a new section "Omdömen") and `tests/reviews.test.ts` (new). The route checks in the order 401 → 400 → 403 → 409/201. 409 comes from `insert … on conflict (user_id, product_id) do nothing returning id`: if no row comes back, the customer has already reviewed the wine. The form posts with `fetch` and runs `router.refresh()` on 201, the same pattern as A's FavoriteButton. The AI asked four questions.
2. "Go ahead. 1. Yes, 'Du har redan recenserat det här vinet.' 2. Five plain radio buttons. 3. Nothing in the list, the rating already says 'Inga omdömen än'. 4. Yes, the first word of profiles.name. One addition: also write a test for 401, a POST without the login cookie. It's cheap and protects the most important part of the route. I check 400 by hand."
   - Answer/result: The AI found that the test account and four other accounts have no row in `profiles`, so the first-name check in the test would be empty and prove nothing. It asked how to solve it.
3. "Option 3 (both). Make sure afterAll removes the test account completely, both the profile and the user in auth.users, even if a test fails. Do it the same way as tests/register.test.ts."
   - Answer/result: The test registers its own account `test-reviews-<uuid>@example.com` named "test-Recensent Testsson", makes a test order and its review with it, and checks that only the first name is shown. `afterAll` removes the order, the wines (the reviews follow) and the producer, and in its own `finally` the account in `auth.users` (the profile follows). The page shows "Kund" when the profile is missing. All 60 tests, build and lint passed.

## What we built
- `POST /api/reviews`: 401 if nobody is logged in, 400 if the product id, the rating (1–5) or the text (max 1,000 characters) is wrong, 403 if the customer hasn't bought the wine, 409 if they have already reviewed it, otherwise 201.
- The section "Omdömen" on `/viner/[slug]`, in its own `<Suspense>`, shows one of four things, decided on the server: a logged-out visitor gets "Har du smakat? Logga in för att skriva ett omdöme." and a button to `/logga-in`; a customer who hasn't bought the wine gets "Köp vinet för att kunna recensera det."; a customer who has already reviewed it gets "Du har redan recenserat det här vinet."; otherwise the form.
- `ReviewForm` is a client component with five radio buttons and a text field. After 201 it runs `router.refresh()`, so the review, the average rating and "Du har redan recenserat" show up at once.
- Under that, the reviews with first name, date, stars and text, newest first. "Kund" when the customer has no profile.

## Problems and how we solved them
- The test account and four other accounts have no row in `profiles`, probably because they were created by hand in Supabase before ticket 16, so their reviews would show no name and the test's first-name check would prove nothing → the page shows "Kund" when the profile is missing, and the test registers its own account with a known name. Told A about the accounts without a profile.

## Our own decisions
- 409 uses the database's `unique (user_id, product_id)` with `on conflict do nothing`, instead of checking with a `select` first. The database is the only one that decides, so it also holds if the customer clicks twice at the same time.
- The checks come in the order 401 → 400 → 403 → 409/201, so nothing is looked up for someone who isn't logged in.
- "Du har redan recenserat det här vinet." instead of the form, so the customer doesn't get a 409 they don't understand.
- Plain radio buttons for the rating: they work with the keyboard and screen readers and are easy to explain.
- No "Inga omdömen än" in the list, since the rating above already says it.
- "First name" means the first word of `profiles.name`.
- We asked for an extra test for 401, since logging in is the most important protection in the route.
- Both a fallback name on the page and an own test account in the test: the fallback protects real customers without a profile, and the test account proves that the first name is really read.
- The review shows the account's name from `profiles`, not the name typed at the checkout, since that is a delivery name on one order and can be someone else's.

## Check
- [x] `npm test` passes (60 tests in 15 files, 4 of them in tests/reviews.test.ts)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: logged out (text and button to /logga-in), logged in without buying ("Köp vinet…"), bought a wine through the checkout and wrote a review (shown at once with first name and date, the rating updated, the form replaced by "Du har redan recenserat…"), sending without a rating is stopped by the browser, and 400 for rating 6 and for a text over 1,000 characters
- [x] Test seen failing four times, one break at a time: no login check → the 401 test failed; no `hasPurchased` check → the 403 test failed; always 201 → the 409 test failed; the whole name instead of the first name → the 201 test's page check failed. The code was restored each time, and no `test-reviews-…` rows were left afterwards.