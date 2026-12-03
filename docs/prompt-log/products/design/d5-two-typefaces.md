# D5: Two typefaces

**Owner:** Products/Lottie   **Branch:** `23-two-typefaces`   **Date:** 2026-12-02

## Prompts
Translated from Swedish.
Ticket numbers are written as D1–D6; the branch names keep the old numbers 19–24.

1. "Instrument Serif clashes with Unica One and Atkinson, so we remove it and keep only two typefaces. Add a ticket D5 "Two typefaces" to docs/tickets/design.md in the same format as the others, and build it. Unica One (font-display, letter-spacing 0.02em): the hero "Gott vin. Fina ögonblick." and short H2s like "Vad är du sugen på?", "Nytt i sortimentet", "Två genvägar…" and "Omdömen". Atkinson Hyperlegible Next in font-semibold: product names (card, the product page's H1, cart, reviews) and longer headings like "Logga in på Korka Upp". Quotes and italic text become plain Atkinson, not italic. Remove Instrument Serif from app/layout.tsx and --font-serif from globals.css, so the font isn't loaded at all. First show a list of every place font-serif is used, with the file, who owns it and what you want to change it to. Write no code before I say OK. Then run test, build and lint, fill in the prompt log and commit, but don't push."
   - Answer/result: A table of the 31 places `font-serif` is used, in 19 files, with each owner and Unica One or Atkinson semibold for each. Short headings of one or two words went to Unica One; sentences, names and empty states went to Atkinson. Three questions: "Två genvägar…" isn't in the code; what to do with "En god historia i varje flaska." and the collection cards' H3s; and whether Users and Orders had been asked.
2. "OK, go. 1. Don't add a new heading, only the cards' H3s become Unica One. 2. Yes, Unica One for "En god historia i varje flaska." and the cards' H3s. 3. I have the group's mandate for the design decisions and tell them myself. Write in the ticket and the prompt log which of their files change."
   - Answer/result: Wrote ticket D5, added the test and saw it fail, swapped every `font-serif`, removed Instrument Serif from `app/layout.tsx` and `--font-serif` from `globals.css`, ran the tests, the build and lint, and wrote this log.

## What we built
- The site has two typefaces. Instrument Serif isn't loaded anymore.
- Unica One with letter-spacing 0.02em: the hero, "Vad är du sugen på?", "Nytt i sortimentet", "En god historia i varje flaska.", the two collection cards' headings, "Omdömen", "Filtrera", "Sammanfattning", "Dina uppgifter", "Leverans", "Betalning", "Din beställning" and "Leveransadress".
- Atkinson Hyperlegible Next, semibold: product names on the cards, the product page, the cart, checkout, the order confirmation and favorites; "Logga in på Korka Upp", "Bli en del av Korka Upp", "Vinet hittades inte", the customer's name on `/konto`, the age question and the empty states.
- The sizes are the same as before.

## Problems and how we solved them
- The first full `npm test` runs had 2 and then 7 tests in `tests/order-confirmation.test.ts` and `tests/wines.test.ts` failing with "Test timed out in 5000ms". The dev server was slow, because `npm run build` was running at the same time. → Ran the two files alone, both with and without the change: all 9 passed. A new full run with nothing else running passed all 74 tests.

## Our own decisions
- The prompt named "Två genvägar…", which isn't on the page. Lottie's decision: no new heading. Only the collection cards' H3s become Unica One.
- Lottie chose Unica One for "En god historia i varje flaska." and the cards' H3s.
- Short headings of one or two words ("Filtrera", "Sammanfattning", "Leverans" …) are in Unica One. Sentences, names and empty states are in Atkinson semibold, because unicase is hard to read in longer text.
- There were no quotes or italic text in the code. The only italic class is `not-italic` on the address on `/order/[uuid]`, which stays.
- The test checks that `/` and a wine's page no longer contain the class `font-serif`. Without `--font-serif` in the theme, any `font-serif` left behind would fall back to the browser's default serif font. The fonts themselves are checked by hand.
- Lottie has the group's mandate for the design decisions and tells the owners. Files owned by others that changed (only class names, or the font loading):
  - Everyone (01): `app/layout.tsx`, `app/globals.css`
  - Users: `app/logga-in/page.tsx` (02), `app/konto/page.tsx` (05), `app/registrera/page.tsx` (16), `app/favoriter/page.tsx` and `components/FavoriteRow.tsx` (18)
  - Orders: `components/CartContents.tsx` (11), `components/AgeQuestion.tsx` (12), `components/CheckoutForm.tsx` (13), `app/order/[uuid]/page.tsx` (14), `app/konto/ordrar/page.tsx` (15)

## Check
- [x] `npm test` passes (74 tests in 18 files)
- [x] `npm run build` passes (the same warning as in ticket D1 about Atkinson's fallback font)
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: `/`, `/viner`, a wine, `/varukorg`, `/kassa`, an order confirmation, `/logga-in`; DevTools → Network → Font shows no Instrument Serif; 360 px without horizontal scroll
- [x] Test seen failing once: the new test was written before the change and failed with "expected … not to contain 'font-serif'". After the change it passed.
