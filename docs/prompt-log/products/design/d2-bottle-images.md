# D2: Our own bottle images

**Owner:** Products/Lottie   **Branch:** `20-bottle-images`   **Date:** 2026-12-02

## Prompts
Translated from Swedish.
Ticket numbers are written as D1–D6; the branch names keep the old numbers 19–24.

1. "Ticket D2 (the bottle images). Create the branch 20-bottle-images from 19-typography. Read ticket D2 and show me the plan. Wait for my OK. After that, build the whole ticket yourself while I'm away: run test, build and lint, see a test fail once, fill in the prompt log, and commit when everything passes. Don't push, I'll check by hand tomorrow."
   - Answer/result: A plan. A new `BottleImage` picks the illustration from the wine's type, with a table of the label's area per type. It writes the name on the label in Unica One, at a size where the longest word fits. `ProductCard` and the product page use it. One new test in `tests/wines.test.ts`.
2. "OK, go. One addition: also replace the images on the two collection cards on the home page (app/page.tsx, my file) with BottleImage, with a red bottle for 'Stora röda' and a suitable one for grill evenings. Leave the cart, the order confirmation and FavoriteRow as they are. Use the same dev server, and commit but don't push."
   - Answer/result: Built the ticket and the addition. The grill card got the rosé bottle.
3. "I have replaced the bottle images in public/bottles/ with transparent WebP files with the same names and dimensions: rott.webp, vitt.webp and so on. Change the extension from .jpeg to .webp in BottleImage and in the test. Check that the cards' image area still has a sand-coloured background, so the bottle stands on the same colour as before, and that the collection cards on the home page now show their own colour behind the bottle. Run npm test, npm run build and npm run lint. Take screenshots of the home page and /viner. Commit but don't push."
   - Answer/result: `BottleImage` uses `/bottles/<type>.webp` and the test looks for `%2Fbottles%2Frott.webp`. No other change was needed: the card and the product page already have `bg-sand` behind the image, and the collection cards' bottle box has no background, so the card's own colour shows through.

## What we built
- Every wine card (on `/`, `/viner` and `/favoriter`) shows our own illustration for the wine's type, with the wine's name on the label in Unica One, centered.
- The main image on `/viner/[slug]` is the same illustration, now in a 4:5 box (was 9:10).
- The two collection cards on `/` show a tilted bottle with "Korka Upp." on the label: red for "Stora röda. Små priser." and rosé for "Goda viner. Glödande kvällar.".
- The image's alt text is the wine's name and type, e.g. "Chianti Classico, Rött". The name on the label is hidden from screen readers (`aria-hidden`), so it isn't read twice. On the collection cards the bottle is only decoration, so its alt text is empty.
- A long name gets a smaller text and breaks between words: "Riesling Grand Cru Schlossberg" takes three lines, "Gewurztraminer Macération" two. An unknown type shows the red bottle.
- The database and `image_url` are unchanged. The cart, the order confirmation and `FavoriteRow` still show the old images.

## Problems and how we solved them
- How big can the name be without being cut off? → The AI measured Unica One in headless Chrome: a letter is about 0.5 of the font size wide. The component uses 0.55 to leave room for wide letters. The font size is the size at which the name's longest word fits on 85 % of the label's width, at most 5 % of the image's width. The size is in `cqw` (percent of the image's width, with `@container`), so it scales with the card. `overflow-wrap: anywhere` is an extra guard that breaks a word instead of cutting it.
- The collection card's image box had its height set by `top` and `bottom`, so it wasn't 4:5. Then `object-cover` would crop the image differently, and the name would miss the label → the box got `aspect-[4/5]` and a fixed width.
- When the AI tried an unknown type, the red bottle showed, but the alt text said "Rött" for a wine that isn't red → the alt text uses the wine's own type, and the raw value if the type is unknown.
- The product page no longer needs `image_url`, so its query selects `p.type` instead.

## Our own decisions
- The grill card has the rosé bottle: most grill wines in the data are red, but De Casta Rosado goes with "Tapas, grillat" too, and the two cards look different side by side.
- The collection bottles have "Korka Upp." on the label, not a real wine's name, since the cards link to a filter, not to one wine.
- `BottleImage` got a `decorative` prop (empty alt text) for the collection cards, where the card's own text says what the link is.
- `ProductCardWine` keeps `image_url`, so `/`, `/viner` and `/favoriter` (whose queries select it) don't have to change.
- The fallback to the red bottle isn't tested through a page, because the database only allows the seven types. The AI checked it once by temporarily passing `"okand"` on every card: every card showed `/bottles/rott.jpeg`. Then it was changed back.
- To check that the names fit, the AI took screenshots with headless Chrome, with the cookie `age_ok=1`: `/viner?q=riesling` and the mousserande wines on desktop, "Gewurztraminer Macération" and "Riesling Grand Cru Schlossberg" at 360 px, `/viner/gewurztraminer-maceration-2022` and the collection cards on `/`. No horizontal scroll on any of them.
- Lottie's decision: transparent WebP illustrations instead of the JPEGs. With the JPEGs, the illustration's beige background showed as a tilted card on the collection cards, most clearly on the green grill card. Now the bottle stands on the card's own colour, and on the sand background on the wine cards. The files are also much smaller (about 40–50 kB instead of 540–760 kB).
- To check by hand: the name on the cards' labels is small (about 9–11 px on a card).

## Check
- [x] `npm test` passes (73 tests in 18 files, also after the change to WebP)
- [x] `npm run build` passes (the same warning about the fallback font as in ticket D1)
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: <starterpage, /viner, the longer names on the bottles, a sertain wines site and the mobileview., 
- [x] Test seen failing once: the AI changed the image path in `BottleImage` from `.jpeg` to `.jpg`, and "D2: our own bottle images > a red wine's card shows the red bottle, with the name and type as alt text" failed. With `.jpeg` back, it passed. (This was before the change to WebP.)
