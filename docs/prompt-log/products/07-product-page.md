# 07: The product page

**Owner:** Products   **Branch:** `07-product-page`   **Date:** 2026-12-01

## Prompts
What we wrote to the AI, in order. Copy or summarize briefly.

1. "Read the ticket, AGENTS.md, the PRD (especially the touchpoints), the ER and the mockup, look at how /viner and ProductCard were built in ticket 04, and make a plan. No code yet."
   - Answer/result: A plan with the files, what runs on the server, and the tests. The AI found that with Cache Components a `notFound()` inside `<Suspense>` keeps status 200, and suggested looking the wine up with `"use cache"` before any `<Suspense>`, with `generateStaticParams` for all slugs. It asked four questions.
2. "Go ahead. Stars and '4,7/5 · 3 omdömen' with a decimal comma, 'Inga omdömen än' without reviews. A wine without a vintage gets the title '<name> | Korka Upp' and 'Producent · Utan årgång'. A Swedish not-found.tsx only for the wine page. Include the test with its own test rows, removed in afterAll even if a test fails. Check the 404 in production too."
   - Answer/result: Built the page, the 404 page and five tests. Showed the test failing once, and checked the status codes with `npm run build && npm start`.
3. "Go with option 1, fill in the prompt log and open a PR."
   - Answer/result: This log and the pull request.

## What we built
- `/viner/[slug]` shows country and region, name, producer and vintage (or "Utan årgång"), the average rating with stars (or "Inga omdömen än"), description, grape, volume, alcohol, price, four taste bars with five steps and food pairing. Fields without a value are hidden.
- The tab title is "<name> <vintage> | Korka Upp", or "<name> | Korka Upp" for a wine without a vintage.
- An unknown slug shows "Vinet hittades inte" with a link to `/viner`, with status 404.
- The whole page is a Server Component, with no `"use client"`. There is a marked place under the price for O's `AddToCartButton` (ticket 11) and A's `FavoriteButton` (ticket 17).

## Problems and how we solved them
- With Cache Components, a page that reads the database inside `<Suspense>` starts the response with 200, so `notFound()` can't give a 404 → `getWine()` uses `"use cache"` and is called before any `<Suspense>`, and `generateStaticParams` lists every slug.
- The rating must show a new review at once (ticket 09), so it can't be cached → it is read in its own component inside `<Suspense>`, after `await connection()`.
- In production (`npm run build && npm start`), the **first** visit to an unknown slug still answers 200, and every later visit answers 404. `partialPrefetching: true` sends the page's shell before the page is done. The visitor still sees "Vinet hittades inte", and Next.js adds `noindex`. `npm run dev`, which the tests use, always answers 404. We tried `ensureStatic = "navigation"`, but the build stops on the login check in the header (A's `getUser()`). **Decision: we accept it and note it here.** Turning off `partialPrefetching` would affect every page, so that is for the group to decide.
- After ticket 12, the layout put the whole page inside `<Suspense>`, so `/viner/finns-inte` answered 200 again, also in `npm run dev` → found by our 404 test, fixed by O in PR #24.
- Next warns in dev that `params` is read outside `<Suspense>` (instant navigation). That is on purpose, since the wine is looked up before `<Suspense>` to get a 404 → the planned fix is `export const instant = false` on the page, which lets the page wait for the server. 
   Fixed in the branch fix-dev-warnings: `export const instant = false`, checked that the warning is gone and that /viner/finns-inte still answers 404.

## Our own decisions
- Sötma is shown as a fourth bar even though the mockup has only three, because the PRD wins.
- "Finns i prototypens sortiment" and "Handplockad favorit" from the mockup are left out.
- The price is one text, "149 kr", instead of a smaller "kr", so the test can find it.
- The rating uses a decimal comma, "4,7/5 · 3 omdömen", and "1 omdöme" for one review.
- `ProductCard` isn't reused, because the product page has a different layout. The image box, the breadcrumb and the colours follow ticket 04.
- The test makes its own producer, two wines and a review from the test account, all named `test-product-page-…`. `afterAll` deletes them even if a test fails.

## Check
- [x] `npm test` passes (22 tests)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: `/viner/chianti-classico-2022`, `/viner/santa-cristina-rosso` (no region, vintage or bars), `/viner/sancerre-les-baronnes-2023` (no Strävhet), `/viner/finns-inte` (404 in DevTools → Network), and a click on a card on `/viner`
- [x] Test seen failing once: replaced `notFound()` with plain text, and "/viner/finns-inte responds 404" failed with "expected 200 to be 404"
