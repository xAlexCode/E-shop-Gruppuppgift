# D7: Hero with an illustration

**Owner:** Products/Lottie   **Branch:** `d7-hero-illustration`   **Date:** 2026-12-03

## Prompts
Translated from Swedish.

1. "Next design ticket, D7 "Hero with an illustration". Add it to docs/tickets/design.md in the same format as the others and build it. Only app/page.tsx (my file) and docs/ change, no new packages. I've put public/hero-still-life.webp (1376×768) in the project: a drawn still life with two wine glasses, a bottle, grapes and olives. The hero on / gets the image to the right of the text, as a guideline from our prototype, not an exact copy. Everything in the hero now stays as it is: the label, the H1 in Unica One, the text, the search form (GET to /viner) and the link "Utforska alla viner", the same colours, typefaces and sand tone. Desktop (from lg): two columns, text on the left and the image on the right, centred vertically. Mobile: the text first, the image under it in full width. No horizontal scroll at 360 px. The image has a transparent background (1196×768), so the paper and the sand tone show through. No mask or background of its own is needed. Check that no box or edge shows around the image. Use next/image with priority, the right sizes, and alt="", since the image is decorative. Add a test in tests/home-page.test.ts that checks that / responds 200, that the HTML contains hero-still-life.webp, and that the H1 and the search form are still there. See the test fail once. Show the plan first and wait for my OK. Then run npm test with the dev server running. Stop the dev server before npm run build, run npm run lint, fill in the prompt log in docs/prompt-log/products/design/d7-hero-illustration.md and commit, but don't push."
   - Answer/result: A plan (a two-column grid in `Hero()`, `next/image`, the test, ticket D7) and four questions: `priority` is deprecated in Next.js 16 in favour of `preload`; the file is 1196×768, not 1376×768 (that is `stilleben.jpeg`); what to do with the uncommitted `public/stilleben.jpeg` and `public/final-preview.png`; and what to do if the H1 wraps in half a column.
2. "OK, go. 1: Yes, use preload. 2: Yes, 1196×768 is right. 3: Don't commit them. Delete public/final-preview.png and public/stilleben.jpeg from public/, I have the original saved elsewhere. 4: Yes, make the text column wider with lg:grid-cols-[1.1fr_1fr] if the H1 wraps, and don't change the H1's size. Write the decision in the log if you do."
   - Answer/result: Created the branch, deleted the two images, wrote the test and saw it fail, built the hero, saw "Fina ögonblick." wrap at 1024 px and widened the text column, then ran the tests, the build and lint, and wrote ticket D7 and this log.
3. "I've replaced public/hero-still-life.webp with a new version: 1173×693. Update width and height on the image in Hero in app/page.tsx to the new size. Change nothing else. Write in the D7 log that the image was replaced with a new Gemini version where the whole motif fits and nothing needs to fade out. Run npm test with the dev server running, stop the server, run npm run build and npm run lint, and commit."
   - Answer/result: The webp hadn't changed yet: the new version was in `public/final-preview.png`, without transparency. Claude asked instead of changing the size.
4. "Now I've added it."
   - Answer/result: Checked the new `hero-still-life.webp` (1173×693, transparent) and changed `width`/`height` to `1173`/`693`. Then `npm test` failed in 7 files with `column "payment_method" of relation "orders" does not exist`: the group's stage 2 migration (ticket 19, PR #44) had dropped the column in Supabase, and this branch was based on the older `main`. Claude proposed committing, rebasing onto `origin/main` and running `npm install`.
5. "Yes, do that: commit the image change, run git rebase origin/main and npm install, and then run test, build and lint again. Rebase is better than merge here since the branch isn't pushed, so the history stays straight. Delete public/final-preview.png and public/Gemini_Generated_Image_….jpeg and don't commit them. Restart the dev server with rm -rf .next && npm run dev after the build. Push when everything passes."
   - Answer/result: Deleted the two images, committed, rebased onto `origin/main` with no conflicts, ran `npm install`, restarted the dev server with a clean `.next`, ran the tests (84 passed), the build and lint, and pushed.

## What we built
- The hero on `/` shows the still life `hero-still-life.webp` next to the text. From `lg` they are two columns (`lg:grid-cols-[1.1fr_1fr]`), centred vertically; below `lg` the image sits under the text in full width.
- The label, the H1, the text, the search form and "Utforska alla viner" are unchanged, as are the colours, typefaces and the sand tone.
- The image uses `next/image` with `preload`, `sizes="(min-width: 1024px) 507px, 100vw"` and `alt=""`.
- The image was replaced with a new Gemini version (1173×693) where the whole motif fits, so nothing needs to fade out: the whole table, the cloth and the vase are in the picture, instead of being cut off and faded out at the edges as in the first version (1196×768).

## Problems and how we solved them
- With `lg:grid-cols-2`, "Fina ögonblick." wrapped onto two lines at 1024 px, because the text column was only about 468 px wide. → The text column got `1.1fr` against the image's `1fr` (Lottie's decision), which gives about 490 px at 1024 px, and the line fits. The H1's size didn't change.
- Headless Chrome can't make a window narrower than about 500 px, so the first 360 px screenshot was cut off and couldn't show a horizontal scroll. → The page was shown in a 360 px wide iframe instead: no horizontal scroll on the page. The only horizontal scrollbar is the category menu's own, which was there before.

- After the image swap, `npm test` failed in 7 files: `column "payment_method" of relation "orders" does not exist`. The group's stage 2 migration (ticket 19, PR #44) had dropped the column in the shared database, and this branch was based on the older `main`. → Rebased onto `origin/main` (Lottie's decision: the branch wasn't pushed, so the history stays straight) and ran `npm install` for the packages stage 2 added. No conflicts, since PR #44 doesn't touch D7's files.
- The first test run after `rm -rf .next` had 9 timeouts at 5 s, because the dev server compiled each page on its first request, as in ticket D5. → A second run, with the pages compiled, passed all 84 tests.
- The dev server kept showing the old image after the swap, because Next.js caches optimised images in `.next/cache/images` under the same URL. → Restarting with `rm -rf .next && npm run dev` shows the new one. In a browser, a hard reload (Cmd+Shift+R) may also be needed.

## Our own decisions
- `preload` instead of `priority`: `priority` is deprecated in Next.js 16 (`node_modules/next/dist/docs`, the `priority` section), and `preload` is its replacement. The image is above the fold, so it is preloaded with a `<link rel="preload">` in `<head>`.
- `sizes`: from `lg` the image column is at most about 507 px wide (`max-w-6xl` 1152 px − 48 px padding − 40 px gap = 1064 px, × 1/2.1). Below `lg` the image is the full width, so `100vw`.
- `width` and `height` are the file's real size, so the browser keeps space for the image and nothing jumps when it loads. First `1196`×`768` (the prompt's first part said 1376×768, but that was the original `stilleben.jpeg`; Lottie confirmed 1196×768), then `1173`×`693` for the new version. `sizes` didn't change, because the column is as wide as before.
- The new version's transparent area has a faint haze in places (alpha at most 10 of 255, about 4 %, along the right edge). It doesn't show against the paper, so no box or edge is visible.
- The new version's source files, `public/final-preview.png` and `public/Gemini_Generated_Image_….jpeg`, are not committed.
- All edge pixels of the image were checked to be fully transparent (alpha 0), so there is no box or edge around it, and the paper and sand tone show through.
- On mobile the H1 is still on three lines at 360 px ("Gott vin. / Fina / ögonblick."), as before this ticket, since its size didn't change.
- `public/stilleben.jpeg` and `public/final-preview.png` were deleted and not committed; Lottie has the original saved elsewhere.
- The ticket's user story is P4 (the home page), as for D4. Only `app/page.tsx` (Lottie's), `tests/home-page.test.ts` (Lottie's) and docs changed, plus the image itself.

## Check
- [x] `npm test` passes (84 tests in 19 files, after the rebase onto stage 2's `main`)
- [x] `npm run build` passes, with no warnings
- [x] `npm run lint` passes
- [ ] Checked by hand in the browser: open `/` at 1024 px+ and at 360 px (DevTools), as in ticket D7's criteria. Claude checked the layout with headless Chrome screenshots at 1024, 1280 and 360 px.
- [x] Test seen failing once: the D7 test was run before the image was added to the hero and failed, because the HTML didn't contain `hero-still-life.webp`. After the change it passed.
