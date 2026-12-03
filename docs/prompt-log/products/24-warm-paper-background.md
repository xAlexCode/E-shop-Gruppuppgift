# 24: Warm paper background

**Owner:** Products/Lottie   **Branch:** `24-warm-paper-background`   **Date:** 2026-12-03

## Prompts
Translated from Swedish.

1. "Next ticket, 24 "Warm paper background". Add it to docs/tickets/design.md in the same format as the others, and build it. The page's background gets warmer and a little grainy, like the background in the bottle images: the colour #f5ede1, with public/paper-grain.webp as a repeated background image (background-repeat: repeat) on body. Do it as a change of the colour variable in app/globals.css, so the rest follows. Surfaces that are light cream or sand today (header, the card's image area, boxes) should match the new background. The image area behind the bottles can be transparent, so the paper shows behind the bottle. Check the contrast: text at least 4.5:1 against the background. Show the plan first. Then run test, build and lint, fill in the prompt log and commit, but don't push."
   - Answer/result: A plan: change `--color-cream`, `--color-sand` and `--color-line` in `globals.css`, add the texture on `body`, and remove `bg-sand` from the image areas. It came with a contrast table (ink 12.5:1, muted 6.1:1, wine 9.7:1 on the paper; muted 5.4:1 on the new sand) and six questions: the thumbnails in the cart and favorites, the white fields, a warmer line colour, the collection cards, which branch to start from, and the test.
2. "OK, with these answers: 1. Yes, transparent in the cart and favorites too, and write it in the ticket as in 23. 2. Yes, the fields stay white. 3. Yes, make --color-line warmer. 4. The collection cards keep their colours. 5. Ticket 23 is already merged, so run git switch main and git pull and create the branch from main. 6. The test of the image file is enough. Commit the change in docs/prompt-log/products/20-bottle-images.md as its own commit ("Ticket 20: update prompt log") before you start on 24."
   - Answer/result: Committed the ticket 20 log on the new branch, wrote ticket 24, wrote the test and saw it fail, changed the colours and the image areas, ran the tests, the build and lint, and wrote this log.

## What we built
- Every page has a warm, grainy paper background: the colour `#f5ede1` with `paper-grain.webp` repeated on top. The header follows, because it has no background of its own.
- Sand (`#ece0cd`) and line (`#e0d4c1`) are warmer, so the boxes and borders match the paper.
- The paper shows behind the bottles on the cards, on a wine's page, in the cart and in favorites.
- The fields and search fields are still white, and the collection cards keep their colours.

## Problems and how we solved them
- The ticket 20 log change was made on `23-two-typefaces`, which was already merged. → Switched to `main` with the change uncommitted, pulled, created `24-warm-paper-background` and committed it there first, so it reaches `main` with this PR.

## Our own decisions
- Lottie chose transparent thumbnails in the cart and favorites too, white fields, a warmer line colour, and the collection cards' own colours.
- Changing `--color-cream` also makes the light text on wine-red buttons and in the footer (`text-cream`) a little warmer. It has 9.7:1 on wine and 12.5:1 on ink, so it stays.
- Contrast was calculated with the WCAG formula: on the paper, ink 12.5:1, muted 6.1:1, wine 9.7:1; on the new sand, muted 5.4:1; on the texture's darkest spots (about `#e6dccb`), muted 5.2:1.
- The test only checks that the texture is served as a WebP image. The look is checked by hand, as with ticket 21.
- Lottie has the group's mandate for the design decisions and tells the owners. Files owned by others that changed (only class names or colours):
  - Everyone (01): `app/globals.css`
  - Users: `components/FavoriteRow.tsx` (18)
  - Orders: `components/CartContents.tsx` (11)

## Check
- [x] `npm test` passes (75 tests in 18 files)
- [x] `npm run build` passes (the same warning as in ticket 19 about Atkinson's fallback font)
- [x] `npm run lint` passes
- [ ] Checked by hand in the browser: <what we clicked>
- [x] Test seen failing once: the new test was run with `paper-grain.webp` moved out of `public`, and failed with status 404 instead of 200. With the file back, it passed.
