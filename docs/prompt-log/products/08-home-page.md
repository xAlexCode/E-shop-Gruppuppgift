# 08: The home page

**Owner:** Products/Lottie   **Branch:** `08-home-page`   **Date:** 2026-12-01

## Prompts
Translated from Swedish.

1. "We're building ticket 08 in docs/tickets/products.md. Read the ticket, AGENTS.md, docs/PRD.md, docs/ER.md and the mockups WholeHomepage.jpg, HomepageFirst.jpg and HomepageSecond.jpg. Good to know: ProductCard takes wine and isFavorite, and AddToCartButton is already in the card (ticket 11). Favorites are read with getFavoriteIds(), which reads cookies, so the cards must be inside <Suspense>, as on app/viner/page.tsx. The search and links should use the filters from ticket 06. Don't change ProductCard, layout.tsx or tests/home.test.ts, others own them. Write the tests in a file of your own. Make a plan, ask me about the images. Don't write any code yet."
   - Answer/result: A plan. Only `app/page.tsx` changes, plus `tests/home-page.test.ts`. The search field is a plain `<form action="/viner" method="get">`, the type circles are built from `WINE_TYPES`, the four newest wines come from `order by created_at desc limit 4` inside `<Suspense>`, and the page stays a Server Component. The AI suggested no test for the error case, since it was built and tested in ticket 06. It asked four questions about images and the selling points.
2. "Go ahead. 1a, the SVG glass. 2a, reuse image_url from two wines. 3: no image, a sand-coloured background. 4: keep the two other selling points and only remove the shipping text. One change in test 2: the footer already links to Rött and Vitt, so 'at least twice' doesn't catch missing circles. Check that all seven type links are in the HTML after the heading 'Vad är du sugen på?'. The error case: agreed, no new test, I check it by hand."
   - Answer/result: Built the home page and four tests. TODO (anything else the AI said or did)

## What we built
- `/` has a hero with "Gott vin. Fina ögonblick.", a search field that leads to `/viner?q=…` (works without JavaScript) and "Utforska alla viner".
- The seven wine types as circles with a small SVG glass in the type's colour, linking to `/viner?typ=…`.
- "Nytt i sortimentet": the four most recently added wines as cards, with the heart and "Lägg i varukorg", and "Se alla viner".
- Two collection cards: "Stora röda. Små priser." → `/viner?typ=rott&pris=100-150`, and "Goda viner. Glödande kvällar." → `/viner?q=grill`.
- The section "En god historia i varje flaska". The free shipping text is removed.

## Problems and how we solved them
- The header and the footer already link to some types (the footer to Rött and Vitt), so a test counting links could pass without the circles → the test only looks at the HTML after the heading "Vad är du sugen på?".
- Answer/result: Built the home page and four tests.

## Our own decisions
- The heading is "Nytt i sortimentet" instead of the mockup's "Våra favoriter just nu", since the section shows the newest wines, not favorites.
- The subline on the red collection card is "Våra bästa röda för 100–150 kr" instead of "under 150 kr", so it matches where the link goes.
- A small SVG glass in the code for the type circles instead of image files: no files, and no copyright questions.
- The collection cards reuse two wines' `image_url` from the shop.
- No hero photo, only a sand-coloured background, since we have no image of our own and a random photo from the web could be under copyright.
- Only the free shipping text was removed from the strip; the other two selling points stay, since the ticket only mentions shipping.
- "Vår favorit" badges and stars from the mockup are left out, since they are Out of scope in the PRD.
- No test for the error case: the "Inga viner matchar dina filter" message was built and tested in ticket 06, and a test here couldn't fail because of this ticket's code. Checked by hand instead.

## Check
- [x] `npm test` passes (56 tests in 14 files, 4 of them in tests/home-page.test.ts)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: search for "rioja", a click on a type circle, the four cards and "Se alla viner", both collection cards, and `/viner?q=finnsinte` for the error case
- [x] Test seen failing - [x] Test seen failing twice: first, all four tests went red against the old temporary home page, before the new page was built. Then, with the page done, `WINE_TYPES.slice(0, 6)` (the seventh circle, Alkoholfritt, gone) and `order by p.created_at asc` (the oldest wines instead of the newest) made "shows the seven types as links after the heading Vad är du sugen på?" and "shows the four most recently added wines and Se alla viner" fail. The type test caught the missing circle because it only looks at the HTML after the heading, where the header's link to Alkoholfritt doesn't count.: <what the agent broke>, and "<the test's name>" failed.