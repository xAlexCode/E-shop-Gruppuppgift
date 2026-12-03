# D6: Warm paper background

**Owner:** Products/Lottie   **Branch:** `24-warm-paper-background`   **Date:** 2026-12-03

## Prompts
Translated from Swedish.
Ticket numbers are written as D1–D6; the branch names keep the old numbers 19–24.

1. "Next ticket, D6 "Warm paper background". Add it to docs/tickets/design.md in the same format as the others, and build it. The page's background gets warmer and a little grainy, like the background in the bottle images: the colour #f5ede1, with public/paper-grain.webp as a repeated background image (background-repeat: repeat) on body. Do it as a change of the colour variable in app/globals.css, so the rest follows. Surfaces that are light cream or sand today (header, the card's image area, boxes) should match the new background. The image area behind the bottles can be transparent, so the paper shows behind the bottle. Check the contrast: text at least 4.5:1 against the background. Show the plan first. Then run test, build and lint, fill in the prompt log and commit, but don't push."
   - Answer/result: A plan: change `--color-cream`, `--color-sand` and `--color-line` in `globals.css`, add the texture on `body`, and remove `bg-sand` from the image areas. It came with a contrast table (ink 12.5:1, muted 6.1:1, wine 9.7:1 on the paper; muted 5.4:1 on the new sand) and six questions: the thumbnails in the cart and favorites, the white fields, a warmer line colour, the collection cards, which branch to start from, and the test.
2. "OK, with these answers: 1. Yes, transparent in the cart and favorites too, and write it in the ticket as in D5. 2. Yes, the fields stay white. 3. Yes, make --color-line warmer. 4. The collection cards keep their colours. 5. Ticket D5 is already merged, so run git switch main and git pull and create the branch from main. 6. The test of the image file is enough. Commit the change in docs/prompt-log/products/20-bottle-images.md as its own commit ("Ticket 20: update prompt log") before you start on D6."
   - Answer/result: Committed the ticket D2 log on the new branch, wrote ticket D6, wrote the test and saw it fail, changed the colours and the image areas, ran the tests, the build and lint, and wrote this log.

3. "Replace the thumbnails in components/CartContents.tsx (Orders) and components/FavoriteRow.tsx (Users) with BottleImage, so the cart and favorites show our bottle images instead of the borrowed photos. Show no name on the label in the thumbnails, since they're too small and the name is already next to them. If BottleImage doesn't have such a mode, add an optional prop for it. Add it to ticket D6 and the prompt log, with which files at Users and Orders change. One more change to ticket D6: the sand surfaces (the hero, the type circles, "En god historia…", the summary boxes and empty states) don't match the new paper, because they are flat. Change --color-sand to #e8d9c3 and give all bg-sand surfaces the same paper-grain.webp as body, with background-blend-mode: multiply, so they look like the same paper in a darker tone. Do it as a shared class or rule in globals.css. Check that the grey text has at least 4.5:1 against the new sand. Run test, build and lint and commit but don't push."
   - Answer/result: Two questions before building. #e8d9c3 multiplied with the grain is on average #decaad, where the grey text only gets 4.44:1. And the cart gets its wines from `GET /api/products`, which didn't return the type, so every bottle would have been red.
4. Lottie chose a lighter sand, `#f2e9dc`, which with the grain is on average exactly `#e8d9c3`. And: "Yes, add type to GET /api/products and update the PRD's API table and the line in ticket 11, but put the test in my own test file, not in Amanda's tests/cart.test.ts. Write in ticket D6 that app/api/products/route.ts (Orders) changes, so I tell Amanda."
   - Answer/result: Wrote the test for `type` and saw it fail, added `type` to the route, the `showName` prop to `BottleImage`, the thumbnails, the `.bg-sand` rule and the new sand colour, updated the PRD, ticket 11 and ticket D6, and ran the tests, the build and lint.
5. After the change, Orders' test "O1: the cart > returns current product details for the requested ids" failed, because it compares the answer to exactly the columns it made, and the answer now also has `type`. Lottie chose to add `type` to that test.
   - Answer/result: Added `type: string` and `type` in `returning` in `tests/cart.test.ts`. Then all 76 tests passed.
6. "Change in ticket D6: the sand surfaces are too dark and yellow. I want them to have the same colour and paper as the background. Remove the multiply rule for .bg-sand and let the bg-sand surfaces be transparent, so the same paper shows. Where a surface needs to be set apart (the summary in the cart and checkout, the box on /logga-in, empty states and the type circles), it gets a thin border in --color-line instead. The hero and "En god historia…" need no border. Update ticket D6 and the prompt log with my decision and why, run test, build and lint and commit but don't push."
   - Answer/result: Removed the `.bg-sand` rule and `--color-sand`, replaced `bg-sand` with `border border-line` on every box that needs an edge, and removed it without a border from the hero and "En god historia i varje flaska.".
7. "Change in ticket D6: transparent turned out too wishy-washy. Give the bg-sand surfaces a half-transparent dark tone on top of the same paper: background-color: rgb(42 41 38 / 0.05), that is ink at 3 % opacity, so the paper and the specks show through and the surface gets a little darker without getting yellower. Do it as a change of --color-sand or a rule for .bg-sand in globals.css. Keep the borders on the type circles, but remove them on boxes where the new tone is enough to set them apart. Check that the grey text has at least 4.5:1, update ticket D6 and the prompt log, run test, build and lint and commit but don't push."
   - Answer/result: Three questions: 0.05 is 5 %, not 3 %, so which one; should the hero and "En god historia…" get the tone too; and which boxes keep their border.
8. Lottie chose 5 %, the tone on the hero and "En god historia…" too, and a border only on the filter chips (and the type circles).
   - Answer/result: Set `--color-sand: rgb(42 41 38 / 0.05)`, put `bg-sand` back on every sand surface, and kept the border only on the type circles and the filter chips.
9. "Now that the bottle images have no background of their own, the product cards need a frame. Give ProductCard its own card surface: background #fbf7f0, a 1 px border in --color-line, a corner radius of 6 px and a little inner margin around the name and price. On hover the border turns wine red (--color-wine), without anything moving. Put a clear focus-visible ring on the card's link. Make the card surface a colour variable in globals.css (for example --color-card). Check that the text has at least 4.5:1 against the card surface, and that the border shows against the paper. Add it to ticket D6 and the prompt log, and note that ProductCard is a shared touchpoint. Run test, build and lint and commit but don't push."
   - Answer/result: Added `--color-card: #fbf7f0`, gave the card a surface, a line border, `rounded-md` (6 px), `px-4`/`pb-4` around the text and price, `hover:border-wine` with only a colour transition, and a wine-red focus-visible ring on both links. The price row sits at the bottom of the card (`mt-auto`). Calculated the contrast and flagged that the line border is faint against the paper.

## What we built
- Every page has a warm, grainy paper background: the colour `#f5ede1` with `paper-grain.webp` repeated on top. The header follows, because it has no background of its own.
- Line (`#e0d4c1`) is warmer, so the borders match the paper.
- Sand is ink at 5 % opacity (`--color-sand: rgb(42 41 38 / 0.05)`) on top of the same paper. Every sand surface is a little darker than the page, the specks show through, and it doesn't get yellower: the hero, the type circles, "En god historia i varje flaska.", the summaries, the info boxes, the empty states and the filter chips.
- Only the type circles and the filter chips have a thin border in line. The other boxes are set apart by the tone alone.
- The cart and favorites show our own bottle illustrations, without the name on the label, in 4:5 thumbnails. `BottleImage` has a new optional prop, `showName` (default `true`).
- `GET /api/products` also returns each wine's `type`.
- The paper shows behind the bottles on the cards, on a wine's page, in the cart and in favorites.
- The product cards have their own frame: the surface `--color-card: #fbf7f0`, a 1 px line border and 6 px corners, with the text, price and buttons inside. On hover the border turns wine red, and both links get a wine-red focus ring with Tab. The prices line up at the bottom of the cards.
- The fields and search fields are still white, and the collection cards keep their colours.

## Problems and how we solved them
- After the card change, the first full `npm test` run had 2 failing tests out of 76. That run didn't print which ones. The dev server was compiling the changed files at the time, as in ticket D5, where tests timed out when the server was slow. → Two new full runs, with nothing else running, passed all 76 tests.
- Adding `type` to `GET /api/products` broke Orders' O1 test, which compares the answer to exactly the columns it made. → `tests/cart.test.ts` now also makes and expects `type` (Lottie's decision).
- The ticket D2 log change was made on `23-two-typefaces`, which was already merged. → Switched to `main` with the change uncommitted, pulled, created `24-warm-paper-background` and committed it there first, so it reaches `main` with this PR.

## Our own decisions
- Lottie chose transparent thumbnails in the cart and favorites too, white fields, a warmer line colour, and the collection cards' own colours.
- Changing `--color-cream` also makes the light text on wine-red buttons and in the footer (`text-cream`) a little warmer. It has 9.7:1 on wine and 12.5:1 on ink, so it stays.
- Contrast was calculated with the WCAG formula: on the paper, ink 12.5:1, muted 6.1:1, wine 9.7:1; on the texture's darkest spots (about `#e6dccb`), muted 5.2:1.
- The product card has two links (the image and the name), so both get the focus ring. The ring is an outline, so it takes no space and nothing moves.
- The price row got `mt-auto`, so it sits at the bottom of the card. The cards in a grid row are as tall as the tallest, and without it the prices would sit at different heights inside the frames.
- Card contrast: ink 13.6:1, muted 6.6:1, wine 10.6:1 on `#fbf7f0`. The wine-red hover border and focus ring have 9.7:1 against the paper.
- The card's line border is faint against the paper: 1.26:1 (1.37:1 against the card itself), and the card surface is 1.09:1 against the paper. WCAG doesn't ask for 3:1 here, because the card's edge only groups content and the links have text, but the frame is subtle. A darker line, e.g. `#bcab91` (1.9:1), would make it clearer.
- `ProductCard` is a shared touchpoint (PRD): Products builds it, Users puts the heart on it (17) and Orders puts "Lägg i varukorg" on it (11). Only its own class names changed; the heart and the button are untouched.
- The line border on the chips and circles is faint (about 1.2:1 against the tone). That is fine for an edge that only groups content; the chips are also recognised by their ✕.
- The tests check that the texture is served as a WebP image and that `GET /api/products` returns `type`. The look is checked by hand, as with ticket D3.
- Lottie's final decision on the sand boxes: ink at 5 % opacity on top of the same paper. Why: a darker, grainy sand (below) looked too dark and yellow; fully transparent boxes with only a border looked too wishy-washy. A see-through dark tone keeps the same paper and specks, only a little darker, without more yellow. Grey text has 5.6:1 on it (4.7:1 on the darkest specks), ink 11.4:1.
- The prompt said "rgb(42 41 38 / 0.05), that is ink at 3 % opacity", but 0.05 is 5 %. Lottie chose 5 %, which is a little more visible against the paper (1.09:1, against 1.06:1 for 3 %) now that most borders are gone.
- The tone is a change of `--color-sand`, not a new rule, so `bg-sand` works as before and every component keeps its usual class.
- The filter chips keep their border, because they are small links that remove a filter, and the border shows they are separate. The type circles keep theirs, as the prompt said.
- Earlier tried and replaced: fully transparent boxes with a thin line border on every box. Too wishy-washy.
- Earlier tried and replaced: the prompt asked for `--color-sand: #e8d9c3`, but multiply with the grain makes it darker: on average `#decaad`, where muted text gets only 4.44:1. Lottie chose `#f2e9dc` instead, which with the grain is on average exactly `#e8d9c3`: ink 10.5:1, muted 5.1:1 on average and 4.8:1 on 99 % of the specks. Only single darkest pixels of the grain reach 4.3:1. Without the image the box is a little lighter (`#f2e9dc`, muted 5.9:1).
- The thumbnails became 4:5 (`aspect-[4/5]`, same height as before), because the bottle images fill their box with `object-cover`, and a narrower or wider box would have cut the bottle.
- The image in the cart and in favorites keeps its alt text ("<name>, <type>"), because it is the only content of a link to the wine.
- The test for `type` is in Lottie's `tests/home-page.test.ts`, not in Orders' `tests/cart.test.ts`. The PRD's API table and ticket 11's criterion now say the route also returns `type`.
- Lottie has the group's mandate for the design decisions and tells the owners. Files owned by others that changed (only class names or colours):
  - Everyone (01): `app/globals.css`
  - Shared touchpoint (Products, used by Users and Orders): `components/ProductCard.tsx`
  - Users: `components/FavoriteRow.tsx` and `app/favoriter/page.tsx` (18), `app/logga-in/page.tsx` (02), `app/registrera/page.tsx` (16)
  - Orders: `app/kassa/page.tsx` and `components/CheckoutForm.tsx` (13), `app/order/[uuid]/page.tsx` (14), `app/konto/ordrar/page.tsx` (15), `components/CartContents.tsx` (11), `app/api/products/route.ts` (11, `type` added to the select), `tests/cart.test.ts` (11, the O1 test expects `type` too), the criterion in `docs/tickets/orders.md` (11)
  - Everyone: the API table in `docs/PRD.md`

## Check
- [x] `npm test` passes (76 tests in 18 files)
- [x] `npm run build` passes (the same warning as in ticket D1 about Atkinson's fallback font)
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: Opened /, /viner, /viner/[slug], /varukorg, /favoriter and /logga-in on desktop and at 360 px: the paper background everywhere with no seams, the cards have a frame and turn wine red on hover, Tab shows the ring, the cart and favorites show the bottle illustrations, the hero and the cart summary are a little darker, the search field is white.
- [x] Test seen failing once: the new test was run with `paper-grain.webp` moved out of `public`, and failed with status 404 instead of 200. With the file back, it passed.
- [x] Test seen failing once: the test for `type` was written before the change to `/api/products` and failed, because the answer had no `type`. After the change it passed.
