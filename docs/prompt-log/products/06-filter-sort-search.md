# 06: Filter, sort and search

**Owner:** Products/Lottie   **Branch:** `06-filter-sort-search`   **Date:** 2026-12-01

## Prompts
Translated from Swedish.

1. "We're building ticket 06 in docs/tickets/products.md. Read the ticket, AGENTS.md, docs/PRD.md, docs/ER.md and the mockup docs/design/Redwinepage.jpg. Look at how app/viner/page.tsx is built in ticket 04, and at the links in Header.tsx and Footer.tsx that already use ?typ=. Also read what node_modules/next/dist/docs says about searchParams with Cache Components. Make a plan: which files you change and create, how each URL parameter works, what runs on the server and what in the browser, and which tests you write. Don't write any code yet."
   - Answer/result: A plan. With Cache Components, `searchParams` is runtime data and must be read inside `<Suspense>`, so the page passes the promise on to an async component, and the heading ("Rött") moves into the Suspense part. New files: `lib/wine-filters.ts` (`readFilters()` validates every parameter and drops unknown values), `components/WineFilters.tsx` (a plain `<form method="get">`) and `tests/wine-filters.test.ts`. Every condition is its own `sql` fragment, nothing is joined with `+`. No `"use client"`. The AI asked five questions.
2. "Go ahead. 1. The button 'Visa viner'. 2. Yes, 0-100, 100-150, 150-250, 250-500 and 500-, the lower limit is included and the upper is not. 3. The name in lowercase is enough. 4. Only the h1. 5. Only typ changes the heading. Two additions: add a test for the chips (the land chip on /viner?typ=rott&land=frankrike links to /viner?typ=rott), and check that the filter panel really shows open on desktop in both Chrome and Safari, since a closed <details> can't always be shown with CSS."
      - Answer/result: Built the filters, chips, sorting, search and eight tests. For the panel it used a hidden checkbox with a `<label>` instead of `<details>`: on mobile the panel is hidden until "Filter" is clicked (`peer-checked:block`), on desktop it is always shown (`lg:block`). It works without JavaScript in every browser, while opening a closed `<details>` with CSS needs `::details-content` (only Safari 18.4 and later). Checked in headless Chrome at 1280 px and 390 px.
3. "I merged origin/main into my 06 branch and got a conflict in app/viner/page.tsx. Alexandra added getFavoriteIds() to WineList in ticket 17 and passes isFavorite to ProductCard. Keep my filter, sort and search logic from 06 and add her favorites part to it. Also check that every place that uses ProductCard passes isFavorite. Show me how you solved the conflict before you continue."
   - Answer/result: Kept both sides' imports, kept the 06 query and layout, added `getFavoriteIds()` after the query and `isFavorite` on the card, and removed the old grid without filters. `app/viner/page.tsx` is the only place that uses `ProductCard`. A type error in A's favorites route went away after `npx next typegen`, since Next's generated route types didn't know the new route yet.
4. "Looks right, finish the merge and run npm test, npm run build and npm run lint."
   - Answer/result: Finished the merge. `npm test`: 35 of 37 passed. Both failures were outside ticket 06: the 404 test on `/viner/finns-inte` (caused by the layout in ticket 12) and a timeout in the sort test when all test files ran at once. Build and lint passed.
5. "Only the chip test too, as you suggested: let urlWithout() keep every filter, see the test go red, and restore it. The others aren't needed."
   - Answer/result: Changed `if (name !== key && value !== "")` to `if (value !== "")` in `urlWithout()`, so the chips kept every filter. "the chip for land links to the same URL without land" went red: the link was `/viner?typ=rott&land=frankrike` instead of `/viner?typ=rott`. The test catches it because it looks for `href="/viner?typ=rott"` with the closing quote. The file was restored, and `git diff` showed no change.

## What we built
- `/viner` can be filtered by wine type, country, grape and price, sorted by price (low–high, high–low) and searched by name, producer, grape and food pairing. Everything is in the URL, so a filtered list can be shared as a link.
- The page shows the number of hits, one chip per active filter (a click removes just that filter), the link "Rensa", and "Inga viner matchar dina filter" with a link to `/viner` when nothing matches.
- `/viner?typ=rott` gets the heading "Rött".
- The filters are a plain form with the button "Visa viner", so they work without JavaScript. On mobile the panel folds up under "Filter".

## Problems and how we solved them
- With Cache Components, reading `searchParams` outside `<Suspense>` breaks the build → the list, the heading and the filters are read in one component inside `<Suspense>`. Only the breadcrumb and "Hitta din nästa favorit" are outside.
- "500+" doesn't work in a URL, since `+` becomes a space → the top price range is written `500-`.
- A closed `<details>` can't always be forced open with CSS on desktop → a hidden checkbox with a `<label>` instead, which works in every browser without JavaScript. Checked in Chrome at desktop and mobile width, and by hand in Safari.
- Ticket 17 (A) changed WineList in app/viner/page.tsx at the same time → merge conflict when merging main into 06. Kept the 06 filter logic and added A's `getFavoriteIds()` and `isFavorite` to it.
- Supabase ran out of connections, so tests, builds and the dev server failed with `EMAXCONNSESSION` → We used Supabase's Session pooler, which allows at most 15 connections at a time for the whole project. postgres.js opens up to 10 connections per program, and every program counts: each person's `npm run dev`, every test file in `npm test` and every worker in `npm run build`. With three of us working at the same time, we went over 15 and nothing worked for anyone. A first tried `max: 1` in `lib/db.ts`, but that made the dev server hang. The fix (A, PR #19) was to switch to the Transaction pooler (port 6543), where many programs share a few connections, with `prepare: false` in `lib/db.ts`, which that pooler needs. What we learned: the database is shared, so one person's tests can block everyone else.
- After merging main, `/viner/finns-inte` answered 200 instead of 404. We tested the commits before and after ticket 12 and found that the layout put the whole page inside `<Suspense>` to read the age cookie, so the response started before `notFound()` → reported to O, who moved only the age question into `<Suspense>` (PR #24), and the 404 came back.
- The sort test timed out after 5 seconds when all ten test files ran against the same dev server at once → `fileParallelism: false` in `vitest.config.ts` runs the files one at a time. It's a shared file, so it was a separate PR (#22) after telling the group.

## Our own decisions
- A "Visa viner" button instead of filtering at once when a list changes, so the filters work without JavaScript and no client component is needed.
- Price ranges: the lower limit is included, the upper isn't, so a wine for 150 kr is only in 150–250. The format matches the links planned in ticket 08.
- Country and grape in the URL are the name in lowercase (`frankrike`, `pinot noir`), not slugs, so no extra column is needed.
- Only `typ` changes the heading, and only the `<h1>`, not the tab title, as the ticket says.
- The PRD wins over the mockup: drop-down lists for price instead of a slider, "Namn A–Ö" instead of "Rekommenderade", and no filters for region, vintage or taste (Out of scope).
- 06 doesn't change `ProductCard` itself, since A added the heart to it in ticket 17 at the same time. After the merge, the page passes `isFavorite` to the card.
- We asked for an extra test for the chips, since the hardest criterion had no test of its own.

## Check
- [ ] `npm test`: 35 of 37 pass. Two failures are outside ticket 06: the 404 test on /viner/finns-inte (caused by the layout from ticket 12, reported to O) and a timeout in the sort test when all test files run at once (fix: `fileParallelism: false`, a separate PR after asking the group).
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: TODO (only what you actually did, e.g. "Rött" in the header, country + price + "Visa viner", search for "rioja", removing one chip, a combination with no hits, mobile view, JavaScript turned off, logged in: filters and hearts together)
- [x] Test seen failing once: TODO (how the code was broken and which test went red)