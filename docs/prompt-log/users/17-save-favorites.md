# 17: Save favorites

**Owner:** Users   **Branch:** `17-save-favorites`   **Date:** 2026-12-01

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. "Hi, do you have everything you need to start on ticket 17?"
   - Answer/result: Yes: the blockers 02, 04 and 07 were merged, and the `favorites` table and `getUser()` existed. The AI made a plan for the routes, `FavoriteButton`, the heart on the cards and the product page, and the test. It asked about changing P's files.
2. "What does P need to do?"
   - Answer/result: I wanted to know where my part ended and P's began. The AI said P would put the heart on the product page and pass `isFavorite` on `/viner`. That was wrong, which I found out in the next prompts.
3. "But is this in a ticket for P or not?"
   - Answer/result: I questioned the answer. No: P's ticket 07 says "A adds the heart in 17", and no P ticket mentions favorites. So it is ours; we only tell P since we change their files.
4. "But if P has already added a heart, it's up to us to do what we wrote, since it's not P's responsibility?"
   - Answer/result: The AI checked the code: P had not built a heart, only left a comment that A puts `FavoriteButton` there in ticket 17.
5. "Does the heart icon exist now?"
   - Answer/result: Only as `HeartIcon` in the header, on the link to `/favoriter`. It isn't clickable and isn't exported.
6. "No, but is it P who should do it?"
   - Answer/result: I wanted a clear answer. No: everything with the heart is ours (A) in ticket 17.
7. "Okay, then it was a misunderstanding on my part, then you can do ticket 17"
   - Answer/result: Now it was clear, so I approved. The AI built the routes, `FavoriteButton`, `getFavoriteIds()`, the heart on `ProductCard` and the product page, and `tests/favorites.test.ts`. The full test run and the build failed with `EMAXCONNSESSION: max clients reached`.
8. "1. P will solve that. 2. Can you specify what that means?"
   - Answer/result: I left P's failing test to P, and asked what the connection error meant. The AI explained that Supabase allows 15 connections at a time and postgres.js opens up to 10 per program (dev server, each test file, each build worker). It suggested A: `max: 1` in `lib/db.ts`, or B: run the test files one at a time.
9. "Change A sounds like a good idea, let's go"
   - Answer/result: I picked A. The AI added `{ max: 1 }` in `lib/db.ts`. The tests got worse until the dev server was restarted.
10. "Now the dev server is running again"
    - Answer/result: I restarted the dev server. The build passed and, on the second run, all tests passed except P's 404 test.

## What we built
- A logged-in customer can click the heart on a wine card on `/viner` or on the product page to save the wine as a favorite, and click again to remove it
- The heart is filled in for wines that already are favorites, also after a reload
- Saving the same wine twice still gives only one favorite
- A logged-out visitor who clicks the heart is sent to `/logga-in`
- `POST /api/favorites` responds `201`, or `401` without a login; `DELETE /api/favorites/[productId]` responds `200`, or `401` without a login

## Problems and how we solved them
- I was unsure whether P or I should put the heart on P's pages, and the AI's first answer was wrong → I kept asking until we checked P's ticket 07, which says A adds the heart in 17, so I did it myself
- The full test run and the build failed with `EMAXCONNSESSION: max clients reached in session mode - max clients are limited to pool_size: 15` → `max: 1` in `lib/db.ts`, so every program only takes one connection, and a restart of the dev server
- After the change the tests first got worse, since the running dev server kept its old connections when it reloaded `lib/db.ts` → I restarted `npm run dev`
- When `register.test.ts` failed in `afterAll`, `test-…@example.com` accounts were left in Supabase → removed them by email
- `/viner/finns-inte responds 404` (P's test from ticket 07) fails, also on `main` without my changes → P solves it

## Our own decisions
- The heart has the same shape as the heart in the header, filled in when the wine is a favorite. We copied the shape instead of exporting it from `Header.tsx`, so we didn't change the header
- `getFavoriteIds()` in `lib/favorites.ts` gives the logged-in customer's favorites, or an empty list, so both `/viner` and the product page (and later `/favoriter`) can use it
- On the product page the heart is read in its own `<Suspense>`, since the wine is cached and the heart depends on who is logged in
- I chose `max: 1` in `lib/db.ts` over running the test files one at a time. It is a change to a file all roles share, so the group should know about it and restart their dev servers after the merge

## Check
- [x] `npm test` passes (all except P's 404 test, which also fails on `main`)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: <what we clicked>
- [x] Test seen failing once: removed `on conflict do nothing`, and the test failed with "expected 500 to be 201"
