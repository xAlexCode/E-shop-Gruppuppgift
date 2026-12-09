# Fix: remove extra texts, the footer headings and a lighter background

**Owner:** Products/Lottie   **Branch:** `main` (no ticket)   **Date:** 2026-12-08

## Prompts
Translated from Swedish.

1. "Remove these texts from the page, and change nothing else in the layout. Show the plan first." The hero's label "Smakfullt utvalt. Personligt upptäckt." and the link "Utforska alla viner ↗"; the heading "Vad är du sugen på?" and the text "En värld av smaker att upptäcka", replaced by an `sr-only` h2 "Vintyper"; the label "Hitta din nästa favorit" on /viner and /sok; the footer line "För vinets skull. För stunderna tillsammans.". Check the spacing, update the test in `tests/home-page.test.ts`, add a line to D7, write this log, commit on `main` without pushing.
   - Answer/result: A plan with the texts, four margin changes and the test change. Searched every test for the removed texts: only the heading test in `tests/home-page.test.ts` used one.
2. "Yes, run the plan, with the four margin changes and a commit on main without a push."
   - Answer/result: Built it, ran the tests, the build and lint, and this log.
3. "One last change in components/Footer.tsx (everyone's file), on main, in the same style as the last one. Show the plan first." Remove "Drick med omtanke.", rename "Mitt Korka Upp" to "Mitt Korka-Upp-konto", and underline the headings "Upptäck" and "Mitt Korka-Upp-konto" with `underline underline-offset-4`, still plain headings, not links.
   - Answer/result: A plan. No test looks for the old texts or the footer headings.
4. "Lighten the background on the whole page in app/globals.css (everyone's file), on main. Show the plan first." A 60 % white veil on top of the paper image on the body, its strength in a variable of its own; `--color-card` white; check the cards' border, that the hero and the summaries still look like their own surfaces, and that all text has at least 4.5:1; screenshots of /, /viner and a product page before and after; a line at the end of D6. Then, in the same message: turn `--color-sand` around, to white at 70 % on top of the paper, give the round wine glass buttons `shadow-sm`, check the hero against the page and the selling-point strip, with `border-y border-line` if the difference is too small, and screenshots of /, /varukorg with one wine and /logga-in.
   - Answer/result: One plan for both the footer and the background, with a longer D6 line that mentions sand and the circles.
5. "Yes, carry out both plans. The hero gets border-y border-line if the screenshots show it's needed. Yes, use your longer D6 line. Two commits on main without a push. Show me the screenshots before and after."
   - Answer/result: The footer as its own commit, then the background, with screenshots before and after.
6. "Make the hero the same colour as the background, it's a bit too light as it is now… In app/page.tsx: remove bg-sand and border-b border-line from the hero section, so it lies straight on the paper. Change nothing else, and leave the other light surfaces as they are. Check that the space between the hero and the selling-point strip looks natural now that the line is gone. Update the D6 line and the log."
   - Answer/result: The hero lies straight on the paper, with no line. The margins are unchanged.
7. "Do the same with the part above the footer": "Mer än bara vin / En god historia i varje flaska. / Vi tror på vin med personlighet…"
   - Answer/result: The section loses `bg-sand` and lies straight on the paper. It had no line to remove.
8. "Also centre the text, so it is in the middle between the footer and the elements above."
   - Answer/result: The section's top padding is removed (`py-20` → `pb-20`), so there are 80 px above it and 80 px below it.
9. Remove the period after "Korka Upp" in the logos.
   - Answer/result: Removed it in `components/Header.tsx`, `components/Footer.tsx` and the collection cards' bottle label in `app/page.tsx`, and took the logo's dot out of the accent comment in `app/globals.css` (commit 70cb28c).

## What we built
- `/`: the hero starts with the H1 and ends with the search form. The wine types have a visually hidden heading "Vintyper" for screen readers.
- `/viner` and `/sok`: the H1 comes straight after the breadcrumb.
- The footer keeps "Ett skolprojekt. Endast för dig över 20 år." under the logo.
- The footer's column headings "Upptäck" and "Mitt Korka-Upp-konto" (was "Mitt Korka Upp") are underlined, with the same offset as the links' hover underline. They are still `<p>`, not links. "Drick med omtanke." is removed.
- The whole page is lighter: a white veil over the paper (`--paper-veil: 0.6`, set in `:root`, so one number changes it), white product cards, and sand turned into white at 70 %, so the hero, the type circles, "En god historia i varje flaska.", the summaries, the info boxes, the empty states and the filter chips are a little lighter than the page instead of darker. The type circles have `shadow-sm`, like the other buttons. The hero and "En god historia i varje flaska." have no sand of their own (and the hero no line): they lie straight on the paper.
- The logo is "Korka Upp" without a period: in the header (where the period was wine red), in the footer, and on the collection cards' bottle label on `/`.

## Our own decisions
- The four margin changes: the hero's H1 loses `mt-6`, since it is now first in its column; the wine type list loses `mt-10`, so there are 64 px (the section's `pt-16`) under the selling points instead of 104 px; the H1 on /viner and /sok goes from `mt-3` to `mt-10`, the label's old distance from the breadcrumb.
- No new ticket, only a "Changed later" line under D7 in `docs/tickets/design.md`. Older prompt logs and ticket 08 still mention the texts, as a record of what was built then.
- `components/Footer.tsx` is everyone's file (01). Lottie asked for the change and tells the group.
- The hero first got sand and `border-b border-line` (not `border-y`, since the header's own line is right above it). Lottie found the light hero too light, so it now lies straight on the paper, with neither. The selling-point strip then reads as the last row of the hero, and its own line under it sets the hero apart from the wine types. The space above the strip (the hero's `py-20`, `sm:py-28`) looked natural at 1280 and 390 px, so the margins are unchanged.
- "En god historia i varje flaska." then lies straight on the paper too. Without its own background it had 160 px above it (the collection cards' `pb-20` and its own `pt-20`) but 80 px below. Lottie wanted it centred, so it lost its top padding: 80 px above (the cards' `pb-20`) and 80 px down to the footer, the same rhythm as between the other sections.
- `--color-cream` is unchanged, since the age question, the quantity menu and the light text on wine red and in the footer use it. The veil is only on the body.
- The cards' border (`#e0d4c1`) is 1.4:1 against the page and 1.5:1 against a white card. It is faint but visible in the screenshots, so `--color-line` is unchanged. It is a decoration, not the only sign of something you can click.
- No new test: colours are checked with screenshots and a contrast calculation.
- The footer headings stay `<p>` elements, since only the text and the underline were asked for. No new test: it is text and style, checked by hand.

## Check
- [x] `npm test`: 116 passed, 6 failed. The 6 are in `checkout.test.ts` and `stripe-webhook.test.ts` (no Stripe keys in the local `.env`), and fail the same way without this change.
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked in headless Chrome at 1280 px: the hero's H1, the wine types under the selling points and the H1 on /viner and /sok have good spacing.
- [x] Test seen failing once: the test looked for "Vintyper" before the page was changed and failed (`expected -1 to be greater than -1`). After the change it passed.

### Footer
- [x] `npm test`: the first full run had 11 failures, 6 of them timeouts (one in the Stripe tests) while the dev server compiled everything after `rm -rf .next` (load average 77). Rerun on their own, those files passed. What is left is the same 6 Stripe failures as above.
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked in headless Chrome at 1280 px on /varukorg: "Drick med omtanke." is gone, and both headings are underlined.

### Background
Contrast, worked out from the pixels of `paper-grain.webp` (the old paper gives the same 12.5 / 6.1 / 9.7 as D6):

| Background | Ink | Muted | Wine |
|---|---|---|---|
| Page, average (`#fbf8f3`) | 13.7:1 | 6.7:1 | 10.6:1 |
| Page, darkest specks | 12.9:1 | 6.3:1 | 10.0:1 |
| Sand, average | 14.3:1 | 7.0:1 | 11.1:1 |
| Sand, darkest specks | 14.0:1 | 6.8:1 | 10.9:1 |
| Card (white) | 14.5:1 | 7.1:1 | 11.3:1 |

- [x] `npm test`: 115 passed, 7 failed: the 6 Stripe failures and one timeout in `order-confirmation.test.ts`, which passed when run on its own (6 of 6).
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Screenshots before and after at 1280 px, with the age cookie set and one wine in the cart: `/`, `/viner`, `/viner/chianti-classico-2022`, `/varukorg` and `/logga-in`. The page is lighter, the cards stand out with their border, the circles lift with their shadow, the summary on `/varukorg` and the info on `/logga-in` are lighter boxes, and the hero was set apart by its line (later removed, see below).

### The hero on the paper
- [x] `npm test`: 112 passed, 10 failed: the 6 Stripe failures and 4 timeouts (in `home-page.test.ts`, `sold-out.test.ts` and `checkout.test.ts`). Rerun on their own, those files passed, apart from the same Stripe failures.
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Screenshots of `/` at 1280 and 390 px: the hero has the same colour as the page, with no line, and the space down to the selling points looks natural.

### "En god historia i varje flaska." on the paper
- [x] Screenshot of the whole of `/` at 1280 px, at the page's own height: the section has the same colour as the page, and the text is centred, about 80 px from the collection cards and 80 px from the footer.
- [x] `npm test`: 116 passed, 6 failed (the same Stripe failures)
- [x] `npm run build` passes
- [x] `npm run lint` passes
